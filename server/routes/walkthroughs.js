import { Router } from "express";
import { requirePropertyId } from "./properties.js";
import { requireAuth } from "../middleware/auth.js";
import { requireBusinessId } from "./business.js";
import { canViewProperty } from "../middleware/permissions.js";
import { addWalkthoughDates, deleteWalkthoughDates, getWalkthroughDates, getWalkthroughToday } from "../services/walkthroughDates.js";
import { addWalkthrough, getWalkthrough, getWalkthroughByDate, getWalkthroughs } from "../services/walkthroughs.js";
import { isValidString } from "../services/utils.js";

const walkthroughsRouter = Router();

const walkthroughSharedMiddleware = [requireAuth, requireBusinessId, canViewProperty, requirePropertyId];

const requireWalkthroughId = (req, res, next) => {
    const { walkthroughId } = req.params;
    
    if(!isValidString(walkthroughId))
        return res.status(404).json({
            message: 'walkthough Id Required'
        });

    next();
}

const requirePageVars = (req, res, next) => {
    const { page, limit } = req.params;

    if(!isValidString(page) || !isValidString(limit))
        return res.status(400).json({
            message: 'page and limit are required'
        });

    next();
}

const extractWalkthroughFields = (req, res, next) => {
    const { walkthrough, propertyId } = req.body;

    if(!isValidString(propertyId) && !walkthrough)
        return res.status(400).json({
            message: 'Property Id, date, and walkthrough are required'
        });

    req.walkthrough = {
        walkthrough, 
        propertyId, 
        date: new Date(new Date().setHours(0, 0, 0, 0)), 
        createdBy: req?.authUser.userId,
        createdAt: new Date()
    }

    next();
}

const canWalkthroughToday = async (req, res, next) => {
    const { propertyId } = req.params;
    const canDo = await getWalkthroughToday(propertyId);

    if(!canDo)
        return res.status(400).json({
            message: 'No walkthrough can be done today'
        });

    const walkthroughToday = await getWalkthroughByDate({ propertyId, date: new Date() });
    const exists = !!walkthroughToday;

    if(exists)
        return res.status(400).json({
            message: 'Todays walkthrough is done'
        });

    next();
}

async function listWalkthrough(req, res, next){
    try{
        const { walkthroughId } = req.params;

        const walkthrough = await getWalkthrough(walkthroughId);

        res.status(200).json({
            walkthrough 
        });
    } catch(error){
        next(error);
    }
}

async function listPastWalkthroughHeaders(req, res, next){
    try{
        const { propertyId, page, limit } = req.params;
  
        const walkthroughHeaders = await getWalkthroughs({ propertyId, page: Number(page), limit: Number(limit) });

        res.status(200).json({
            walkthroughHeaders
        });
    } catch(error){
        next(error);
    }
}

async function listWalkthroughDates(req, res, next){
    try{
        const { propertyId } = req.params;

        const dates = await getWalkthroughDates(propertyId);

        res.status(200).json({
            dates
        });
    } catch(error){
        next(error);
    }
}

async function isWalkthroughToday(req, res, next){
    try{
        const { propertyId } = req.params;

        const isToday = await getWalkthroughToday(propertyId);

        res.status(200).json({
            isWalkthroughToday: isToday
        });
    } catch(error){
        next(error);
    }
}

async function createWalkthrough(req, res, next){
    try{
        const walkthrough = req.walkthrough;

        await addWalkthrough(walkthrough);

        res.status(200).json({
            walkthrough
        });
    } catch(error){
        next(error);
    }
}

async function editWalkthroughDates(req, res, next){
    try{
        const { propertyId } = req.params;
        const { datesToAdd, datesToRemove } = req.body;
        
        if(datesToAdd?.length === 0 && datesToRemove.length === 0)
            return res.status(400).json({
                message: 'Invalid date arrays'
            });

        await Promise.all([
            addWalkthoughDates({ propertyId, dates: datesToAdd }),
            deleteWalkthoughDates({ propertyId, dates: datesToRemove})
        ]);

        res.status(200).json({
            message: 'walkthrough dates successfully updated'
        })
    } catch(error){
        if(error.code === 11000)
            return res.status(200).json({
                message: 'walkthrough dates successfully updated'
            });

        next(error);
    }
}



walkthroughsRouter.get('/dates/:propertyId', walkthroughSharedMiddleware, listWalkthroughDates);
walkthroughsRouter.put('/dates/:propertyId', walkthroughSharedMiddleware, editWalkthroughDates); //may remove, convert to cron job

walkthroughsRouter.get('/today/:propertyId', walkthroughSharedMiddleware, isWalkthroughToday);

walkthroughsRouter.get('/property/:propertyId/:page/:limit', walkthroughSharedMiddleware, requirePageVars, listPastWalkthroughHeaders);
walkthroughsRouter.post('/:propertyId', walkthroughSharedMiddleware, extractWalkthroughFields, canWalkthroughToday, createWalkthrough);
walkthroughsRouter.get('/:walkthroughId', requireAuth, requireBusinessId, canViewProperty, requireWalkthroughId, listWalkthrough);

export default walkthroughsRouter;