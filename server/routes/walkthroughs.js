import { Router } from "express";
import { requirePropertyId } from "./properties.js";
import { requireAuth } from "../middleware/auth.js";
import { requireBusinessId } from "./business.js";
import { canViewProperty } from "../middleware/permissions.js";
import { addWalkthoughDates, deleteWalkthoughDates, getWalkthroughDates, getWalkthroughToday } from "../services/walkthroughDates.js";

const walkthroughsRouter = Router();

//const walkthroughSharedMiddleware = [requireAuth, requireBusinessId, canViewProperty, requirePropertyId];
const walkthroughSharedMiddleware = [requirePropertyId];

const requireWalkthroughId = (req, res, next) => {
    const { walkthroughId } = req.params;
    
    if(!isValidString(walkthroughId))
        return res.status(404).json({
            message: 'walkthough Id Required'
        });

    next();
}

async function listWalkthrough(req, res, next){
    try{
        console.log('reached');

        res.status(200).json({ message: 'worked' });
    } catch(error){
        next(error);
    }
}

async function listPastWalkthroughHeaders(req, res, next){
    try{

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

walkthroughsRouter.get('/:propertyId', walkthroughSharedMiddleware, listPastWalkthroughHeaders);
walkthroughsRouter.post('/:propertyId', walkthroughSharedMiddleware, createWalkthrough);
walkthroughsRouter.get('/:propertyId/:walkthroughId', walkthroughSharedMiddleware, requireWalkthroughId, listWalkthrough);

export default walkthroughsRouter;