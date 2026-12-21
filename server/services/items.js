import { ObjectId } from "mongodb";
import { getMongoDb } from "../db/mongo.js";

const ITEM_COLLECTION = 'items';

export async function getRoomItems(roomId){
    return getMongoDb()
        .collection(ITEM_COLLECTION)
        .find(
            { roomId: new ObjectId(roomId), deleted: { $ne: true } },
            { projection: { deleted: 0 }}
        )
        .sort({ order: 1 })
        .toArray();
}

export async function updateRoomItems({ roomId, items }){
    if(items?.length === 0)
        return;

    return getMongoDb()
        .collection(ITEM_COLLECTION)
        .bulkWrite(
            items.map(({ _id, createdAt, roomId: roomIdPulled, ...updates }) => ({
                updateOne: {
                    filter: { _id: new ObjectId(_id) },
                    update: { 
                        $set: { ...updates, updatedAt: new Date() },
                        $setOnInsert: {
                            deleted: false,
                            createdAt: new Date(),
                            roomId: new ObjectId(roomId)
                        }
                    },
                    upsert: true
                }
            }))
        );
}

export async function deleteItems(itemIds){
    if(itemIds?.length === 0)
        return;

    return getMongoDb()
        .collection(ITEM_COLLECTION)
        .updateMany(
            { _id: { $in: itemIds.map((id) => new ObjectId(id) )}},
            { $set: { deleted: true }}
        );
}

export async function deleteAllRoomItems(roomId){
    return getMongoDb()
        .collection(ITEM_COLLECTION)
        .updateMany(
            { roomId: new ObjectId(roomId) },
            { $set: { deleted: true }}
        );
}