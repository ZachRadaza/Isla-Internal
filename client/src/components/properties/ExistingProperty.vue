<script setup>
import { ref } from 'vue';
import useProperties from '../../composables/useProperties.js';
import useBusinessMember from '../../composables/useBusinessMember.js';
import useUser from '../../composables/useUser.js';
import LoadingOverlay from '../global/LoadingOverlay.vue';
import router from '../../router';

const { loadProperties, properties, loadProperty } = useProperties();
const { currentBusinessId } = useBusinessMember();
const { runOnUserLoad } = useUser();

const loading = ref(false);
const error = ref(null);
const propertyExists = ref(false);

runOnUserLoad(async () => {
    if(!currentBusinessId.value){
        error.value = 'Not currently in a business';
        return;
    }

    const { propertyId } = router.currentRoute.value.params;

    await verifyPropertyId(currentBusinessId.value, propertyId);

    if(propertyExists)
        await loadProperty(currentBusinessId.value, propertyId);
});

async function verifyPropertyId(businessId, propertyId){
    loading.value = false;

    try{
        if(properties.value.length === 0)
            await loadProperties(businessId);

        const validPropertyId = !!properties.value.find((property) => property._id === propertyId);
        propertyExists.value = validPropertyId;

        error.value = 'Property ID is invalid';
    } catch(e){
        error.value = e.message;
    } finally{
        loading.value = false;
    }
}

</script>
<template>
    <main class="existing-property">
        <LoadingOverlay :loading/>

        <div v-if="!loading && !propertyExists">
            <h4 class="error existing-property__error">{{ error }}</h4>
        </div>

        <div class="existing-property__content" v-else>
            <slot />
        </div>
    </main>
</template>
<style scoped>
.existing-property{
    padding: var(--space-7);
}

.existing-property__error{
    text-align: center;
}
</style>