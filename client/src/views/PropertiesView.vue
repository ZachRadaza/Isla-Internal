<script setup>
import { ref, watch } from 'vue';
import PropertyComponent from '../components/properties/PropertyComponent.vue';
import AddPropertyDialog from '../components/properties/AddPropertyDialog.vue';
import { getProperties } from '../services/properties.js';
import useBusinessMember from '../composables/useBusinessMember.js';
import useUser from '../composables/useUser.js';

const { currentBusinessId } = useBusinessMember();
const { userInitialized } = useUser();

const addPropertyDialog = ref(null);
const properties = ref([]);

const loading = ref(false);
const error = ref(null);

async function loadProperties(){
    loading.value = true;
    
    try{
        const { properties: propertiesLoaded } = await getProperties(currentBusinessId.value);
        properties.value = propertiesLoaded
        error.value = null;
    } catch(e){
        error.value = e.message;
    } finally{
        loading.value = false;
    }
}


watch(userInitialized, () => {
    if(!currentBusinessId.value)
        return;

    loadProperties();
}, { immediate: true });

</script>
<template>
<main>
    <h2>Properties</h2>

    <div class="properties__properties" v-if="properties.length > 0">
        <PropertyComponent 
            v-for="property in properties" 
            :key="property._id"
            :property
        />
    </div>

    <button class="btn-primary" @click="addPropertyDialog.openDialog()">Add Property</button>

    <AddPropertyDialog ref="addPropertyDialog"/>
</main>
</template>
<style scoped>

main{
    display: flex;
    flex-direction: column;
    padding: var(--space-7);
    gap: var(--space-4);
}

.properties__properties{
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-4);
}

</style>