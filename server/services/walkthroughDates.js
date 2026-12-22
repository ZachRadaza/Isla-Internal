import { getMongoDb } from "../db/mongo.js";

const WALKTHROUGH_DATES_COLLECTION = 'walkthrough_dates';

export async function isWalkthroughToday(propertyId){
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const exists = await getMongoDb()
        .collection(WALKTHROUGH_DATES_COLLECTION)
        .findOne({
            propertyId,
            date: {
                $gte: today,
                $lt: tomorrow
            }
        });

    return !!exists;
}

export async function getWalkthroughDates(propertyId){
    return getMongoDb()
        .collection(WALKTHROUGH_DATES_COLLECTION)
        .find({ propertyId })
        .toArray();
}

export async function addWalkthoughDates({ propertyId, dates }){
    return getMongoDb()
        .collection(WALKTHROUGH_DATES_COLLECTION)
        .insertMany(
            dates.map(date => ({
                propertyId,
                date,
                createdAt: new Date().setHours(0, 0, 0, 0)
            }))
        );
}

export async function deleteWalkthoughDates({ propertyId, dates }){
    return getMongoDb()
        .collection(WALKTHROUGH_DATES_COLLECTION)
        .deleteMany({
            propertyId,
            date: { $in: dates }
        });
}