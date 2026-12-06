import { readonly, ref } from "vue";
import { getProperties } from "../services/properties";
import router from "../router";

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

async function verifyPropertyId(businessId){
    if(properties.value.length === 0)
        await loadProperties(businessId);

    const { propertyId } = router.currentRoute.value.params;

    const validPropertyId = !!properties.value.find((property) => property._id === propertyId);

    return validPropertyId;
}


export default () => ({
    properties,
    loading: readonly(loading),
    error: readonly(error),
    loadProperties,
    verifyPropertyId
});