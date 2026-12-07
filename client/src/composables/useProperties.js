import { readonly, ref } from "vue";
import { getProperties, getProperty } from "../services/properties";

const properties = ref([]);
const currentProperty = ref(null);

const loading = ref(false);
const error = ref(null);

async function loadProperties(businessId){
    loading.value = true;
    
    try{
        const { properties: propertiesLoaded } = await getProperties(businessId);
        properties.value = propertiesLoaded
        error.value = null;
    } catch(e){
        error.value = e.message;
    } finally{
        loading.value = false;
    }
}

async function loadProperty(businessId, propertyId){
    loading.value = true;

    try{
        const { property } = await getProperty(businessId, propertyId);

        currentProperty.value = property;
        error.value = null;
    } catch(e){
        error.value = e.message;
    } finally{
        loading.value = false;
    }
}

export default () => ({
    properties,
    currentProperty: readonly(currentProperty),
    loading: readonly(loading),
    error: readonly(error),
    loadProperties,
    loadProperty
});