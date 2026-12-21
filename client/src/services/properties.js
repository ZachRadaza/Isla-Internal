import { httpRequest } from "../utils/http";

const PROPERTY_ENDPOINT = '/properties';

export async function getProperties(businessId){
    return httpRequest.get(`${PROPERTY_ENDPOINT}/business/${businessId}`);
}

export async function getProperty(businessId, propertyId){
    return httpRequest.get(`${PROPERTY_ENDPOINT}/${businessId}/${propertyId}`);
}

export async function insertProperty(businessId, { name, address }){
    return httpRequest.post(`${PROPERTY_ENDPOINT}/`, { name, address, businessId, rooms: [] });
}

export async function updateProperty(businessId, propertyId, { name, address, rooms, roomsDeleted }){
    return httpRequest.put(`${PROPERTY_ENDPOINT}/${propertyId}`, { name, address, rooms, roomsDeleted, businessId });
}

export async function removeProperty(businessId, propertyId){
    return httpRequest.delete(`${PROPERTY_ENDPOINT}/${propertyId}`, { businessId });
}