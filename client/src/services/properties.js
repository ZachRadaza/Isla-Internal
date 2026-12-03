import { httpRequest } from "../utils/http";

const PROPERTY_ENDPOINT = '/properties';

export async function getProperties(businessId){
    return httpRequest.get(`${PROPERTY_ENDPOINT}/business/${businessId}`);
}

export async function insertProperty(businessId, property){
    return httpRequest.post(`${PROPERTY_ENDPOINT}/`, { ...property, businessId, rooms: [] });
}