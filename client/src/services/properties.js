import { httpRequest } from "../utils/http";

const PROPERTY_ENDPOINT = '/properties';

export async function getProperties(businessId){
    return httpRequest.get(`${PROPERTY_ENDPOINT}/business/${businessId}`);
}

export async function getProperty(businessId, propertyId){
    return httpRequest.get(`${PROPERTY_ENDPOINT}/${businessId}/${propertyId}`);
}

export async function insertProperty(businessId, property){
    return httpRequest.post(`${PROPERTY_ENDPOINT}/`, { ...property, businessId, rooms: [] });
}

export async function removeProperty(businessId, propertyId){
    return httpRequest.delete(`${PROPERTY_ENDPOINT}/${propertyId}`, { businessId });
}