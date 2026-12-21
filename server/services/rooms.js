import { ObjectId } from "mongodb";
import { getMongoDb } from "../db/mongo.js";
import { deleteAllRoomItems, deleteItems, getRoomItems, updateRoomItems } from "./items.js";

const ROOM_COLLECTION = 'rooms';

export async function getRoom(roomId){
    const [checklist, room] = await Promise.all([
        getRoomItems(roomId),
        getMongoDb()
            .collection(ROOM_COLLECTION)
            .findOne(
                { _id: new ObjectId(roomId), deleted: { $ne: true } },
                { projection: { deleted: 0 }}
            )
    ]);
 
    return { ...room, checklist };
}

export async function getPropertyRooms(propertyId){
    const rooms = await getMongoDb()
        .collection(ROOM_COLLECTION)
        .find(
            { propertyId: new ObjectId(propertyId), deleted: { $ne: true } },
            { projection: { deleted: 0 }}
        )
        .sort({ order: 1 })
        .toArray();

    const propertyRooms = Promise.all(rooms.map(async (room) => {
        const checklist = await getRoomItems(room._id);
        return { ...room, checklist };
    }));

    return propertyRooms;
}

export async function insertRoom({ propertyId, name, checklist }){
    const inserted = await getMongoDb()
        .collection(ROOM_COLLECTION)
        .insertOne({
            propertyId: new ObjectId(propertyId),
            name,
            checklist,
            createdAt: new Date(),
            updatedAt: null,
            deleted: false
        });

    await updateRoomItems({ roomId: inserted.insertedId, items: checklist })

    return inserted;
}

export async function insertRooms(rooms, propertyId){
    if(rooms?.length === 0)
        return;

    const roomsWithIds = rooms.map((room) => ({
        ...room,
        _id: new ObjectId()
    }));

    await Promise.all(
        roomsWithIds.map(({ _id, checklist }) =>
            updateRoomItems({ roomId: _id, items: checklist ?? [] })
        )
    );

    return getMongoDb()
        .collection(ROOM_COLLECTION)
        .bulkWrite(
            rooms.map(({ name, checklist }) => ({
                insertOne: {
                    document: {
                        propertyId: new ObjectId(propertyId),
                        name,
                        createdAt: new Date(),
                        updatedAt: null,
                        deleted: false
                    }
                }
            }))
        );
}

export async function updateRoom({ roomId, updates }){
    await Promise.all([
        updateRoomItems({ roomId, items: updates?.checklist }),
        deleteItems(updates?.checklistItemsDeleted ?? [])
    ]);
    delete updates?.checklist;
    delete updates?.propertyId;
    delete updates?.checklistItemsDeleted;

    return getMongoDb()
        .collection(ROOM_COLLECTION)
        .updateOne(
            { _id: new ObjectId(roomId)},
            { $set: { ...updates, updatedAt: new Date()} }
        )
}

export async function updateRooms({ rooms, propertyId }) {
    if(rooms?.length === 0)
        return;

    const roomsWithIds = rooms.map(({ propertyId, ...room}) => ({
        ...room,
        _id: room._id
            ? new ObjectId(room._id)
            : new ObjectId()
    }));

    await Promise.all(
        roomsWithIds.map(({ _id, checklist, checklistItemsDeleted }) => 
            Promise.all([
                updateRoomItems({ roomId: _id, items: checklist ?? [] }),
                deleteItems(checklistItemsDeleted ?? [])
            ])
        )
    );

    return getMongoDb()
        .collection(ROOM_COLLECTION)
        .bulkWrite(
            roomsWithIds.map(({ _id, checklist, createdAt, checklistItemsDeleted, ...updates }) => ({
                updateOne: {
                    filter: { _id },
                    update: {
                        $set: { ...updates, updatedAt: new Date() },
                        $setOnInsert: {
                            deleted: false,
                            createdAt: new Date(),
                            propertyId: new ObjectId(propertyId)
                        }
                    },
                    upsert: true
                }
            }))
        );
}

export async function deleteRoom(roomId){
    await deleteAllRoomItems(roomId);

    return getMongoDb()
        .collection(ROOM_COLLECTION)
        .updateOne(
            { _id: new ObjectId(roomId)},
            { $set: { deleted: true } }
        );
}

export async function deleteRooms(roomIds){
    await Promise.all(roomIds.map((id) => deleteAllRoomItems(id)));

    return getMongoDb()
        .collection(ROOM_COLLECTION)
        .updateMany(
            { _id: { $in: roomIds.map((id) => new ObjectId(id) )}},
            { $set: { deleted: true }}
        );
}

export async function deleteAllPropertyRooms(propertyId){
    const rooms = await getPropertyRooms(propertyId);

    await Promise.all(rooms.map((room) => deleteAllRoomItems(room._id)));

    return getMongoDb()
        .collection(ROOM_COLLECTION)
        .updateMany(
            { propertyId: new ObjectId(propertyId) },
            { $set: { deleted: true }}
        );
}