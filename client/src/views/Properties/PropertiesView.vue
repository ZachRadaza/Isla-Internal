<script setup>
import { ref } from 'vue';
import PropertyComponent from '../../components/properties/PropertyComponent.vue';
import AddPropertyDialog from '../../components/properties/AddPropertyDialog.vue';
import useBusinessMember from '../../composables/useBusinessMember.js';
import useUser from '../../composables/useUser.js';
import useProperties from '../../composables/useProperties.js';
import LoadingOverlay from '../../components/global/LoadingOverlay.vue';
import DeletePropertyDialog from '../../components/properties/DeletePropertyDialog.vue';
import AddIcon from '../../components/icons/AddIcon.vue';

const { currentBusinessId } = useBusinessMember();
const { runOnUserLoad } = useUser();
const { properties, loading, loadProperties } = useProperties();

const addPropertyDialog = ref(null);
const deletePropertyDialog = ref(null);

runOnUserLoad(() => {
    if(!currentBusinessId.value || properties.value.length > 0)
        return;

    loadProperties(currentBusinessId.value);
});

function deleteProperty(property){
    deletePropertyDialog.value?.openDialog(property);
}

</script>
<template>
<main>
    <h2>Properties</h2>

    <LoadingOverlay :loading />
    <div class="properties__properties" v-if="properties.length > 0">
        <PropertyComponent 
            v-for="property in properties" 
            :key="property._id"
            :property
            @delete-property="deleteProperty"
        />
    </div>

    <button class="btn-primary btn-icon-text" @click="addPropertyDialog.openDialog()">
        <AddIcon />
        Add Property
    </button>

    <AddPropertyDialog ref="addPropertyDialog"/>
    <DeletePropertyDialog ref="deletePropertyDialog"/>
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