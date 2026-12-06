import { readonly, ref } from "vue";
import { getProperties } from "../services/properties";

const properties = ref([]);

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

export default () => ({
    properties,
    loading: readonly(loading),
    error: readonly(error),
    loadProperties
});