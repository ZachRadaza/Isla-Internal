import { Router } from "express";
import { requirePropertyId } from "./properties.js";
import { requireAuth } from "../middleware/auth.js";
import { requireBusinessId } from "./business.js";
import { canViewProperty } from "../middleware/permissions.js";

const walkthroughsRouter = Router();

const walkthroughSharedMiddleware = [requireAuth, requireBusinessId, canViewProperty, requirePropertyId];

const requireWalkthroughId = (req, res, next) => {
    const { walkthroughId } = req.params;
    
    if(!isValidString(walkthoughId))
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

    } catch(error){
        next(error);
    }
}

async function isWalkthroughToday(req, res, next){
    try{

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

    } catch(error){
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