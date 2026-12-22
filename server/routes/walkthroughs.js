import { Router } from "express";

const walkthroughsRouter = Router();

function test(req, res, next){
    try{
        console.log('reached');

        res.status(200).json({ message: 'worked' });
    } catch(error){
        next(error);
    }
}

walkthroughsRouter.get('/', test);

export default walkthroughsRouter;