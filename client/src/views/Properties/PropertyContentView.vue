<script setup>
import { watch } from 'vue';
import useBusinessMember from '../../composables/useBusinessMember';
import useProperties from '../../composables/useProperties';
import useUser from '../../composables/useUser';
import router from '../../router';

const { properties, loadProperties } = useProperties();
const { currentBusinessId } = useBusinessMember();
const { userInitialized } = useUser();

async function verifyPropertyId(){
    if(properties.value.length === 0)
        await loadProperties(currentBusinessId.value);

    const { propertyId } = router.currentRoute.value.params;

    const validPropertyId = !!properties.value.find((property) => property._id === propertyId);

    console.log(validPropertyId);
}

watch(userInitialized, () => {
    if(!currentBusinessId.value)
        return;

    verifyPropertyId();
}, { immediate: true });

</script>
<template>
<main>
    contnet
</main>
</template>
<style scoped>
</style>