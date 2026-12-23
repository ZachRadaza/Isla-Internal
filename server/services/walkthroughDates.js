import { ObjectId } from "mongodb";
import { getMongoDb } from "../db/mongo.js";

const WALKTHROUGH_DATES_COLLECTION = 'walkthrough_dates';

export async function getWalkthroughToday(propertyId){
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const exists = await getMongoDb()
        .collection(WALKTHROUGH_DATES_COLLECTION)
        .findOne({
            propertyId: new ObjectId(propertyId),
            date: {
                $gte: today,
                $lt: tomorrow
            }
        });

    return !!exists;
}

export async function getWalkthroughDates(propertyId){
    const dates = await getMongoDb()
        .collection(WALKTHROUGH_DATES_COLLECTION)
        .find({ propertyId: new ObjectId(propertyId) })
        .toArray();
    
    return dates.map(dateDoc => dateDoc?.date);
}

export async function addWalkthoughDates({ propertyId, dates }){
    return getMongoDb()
        .collection(WALKTHROUGH_DATES_COLLECTION)
        .insertMany(
            dates.map(date => ({
                propertyId: new ObjectId(propertyId),
                date: new Date(new Date(date).setHours(0, 0, 0, 0)),
                createdAt: new Date()
            })),
            { ordered: false }
        );
}

export async function deleteWalkthoughDates({ propertyId, dates }){
    return getMongoDb()
        .collection(WALKTHROUGH_DATES_COLLECTION)
        .deleteMany({
            propertyId: new ObjectId(propertyId),
            date: { $in: dates }
        });
}