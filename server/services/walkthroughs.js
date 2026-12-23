import { ObjectId } from "mongodb";
import { getMongoDb } from "../db/mongo.js";
import { getUserById, getUsers } from "./users.js";

const WALKTHROUGHS_COLLECTION = 'walkthroughs';

export async function getWalkthroughs({ propertyId, page, limit }){
    const walkthroughs = await getMongoDb()
        .collection(WALKTHROUGHS_COLLECTION)
        .find(
            { propertyId: new ObjectId(propertyId) },
            { projection: { walkthrough: 0, propertyId: 0 }}
        )
        .sort({ date: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray();

    const userIds = walkthroughs.map(wt => wt?.createdBy);
    const users = await getUsers(userIds);
    const usersMap = new Map(users.map(user => [user._id, user]));

    return walkthroughs.map(wt => ({
        ...wt,
        createdBy: usersMap.get(wt?.createdBy)
    }));
}

export async function getWalkthrough(walkthroughId){
    const walkthrough = await getMongoDb()
        .collection(WALKTHROUGHS_COLLECTION)
        .findOne({
            _id: new ObjectId(walkthroughId)
        });

    const user = await getUserById(walkthrough?.createdBy);

    return {
        ...walkthrough,
        createdBy: user
    };
}

export async function getWalkthroughByDate({ propertyId, date }){
    const day = new Date(date);
    day.setHours(0, 0, 0, 0);

    const nextDay = new Date(day);
    nextDay.setDate(nextDay.getDate() + 1);

    return getMongoDb()
        .collection(WALKTHROUGHS_COLLECTION)
        .findOne({
            propertyId: new ObjectId(propertyId),
            date: {
                $gte: day,
                $lt: nextDay
            }
        });
}

export async function addWalkthrough({ walkthrough, propertyId, date, createdBy, createdAt }){
    return getMongoDb()
        .collection(WALKTHROUGHS_COLLECTION)
        .insertOne({
            walkthrough, 
            propertyId: new ObjectId(propertyId),
            date, 
            createdBy: new ObjectId(createdBy),
            createdAt
        });
}