<script setup>
import { ref, watch } from 'vue';
import useProperties from '../../composables/useProperties.js';
import useBusinessMember from '../../composables/useBusinessMember.js';
import useUser from '../../composables/useUser.js';
import LoadingOverlay from '../global/LoadingOverlay.vue';
import router from '../../router';

const { loadProperties, properties } = useProperties();
const { currentBusinessId } = useBusinessMember();
const { userInitialized } = useUser();

const loading = ref(false);
const error = ref(null);
const propertyExists = ref(false);

watch(userInitialized, async () => {
    if(!currentBusinessId.value){
        error.value = 'Not currently in a business';
        return;
    }

    await verifyPropertyId(currentBusinessId.value);
}, { immediate: true });

async function verifyPropertyId(businessId){
    loading.value = false;

    try{
        if(properties.value.length === 0)
            await loadProperties(businessId);

        const { propertyId } = router.currentRoute.value.params;

        const validPropertyId = !!properties.value.find((property) => property._id === propertyId);
        propertyExists.value = validPropertyId;

        error.value = null;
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
            <h4 class="error existing-property__error">Property ID is invalid</h4>
        </div>

        <div v-else>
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