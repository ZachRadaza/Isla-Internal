<script setup>
import { ref } from 'vue';
import PropertyComponent from '../components/properties/PropertyComponent.vue';
import AddPropertyDialog from '../components/properties/AddPropertyDialog.vue';

const addPropertyDialog = ref(null);

</script>
<template>
<main>
    <h2>Properties</h2>

    <div class="properties__properties">
        <PropertyComponent />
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