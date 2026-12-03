<script setup>
import PropertyComponent from '../components/properties/PropertyComponent.vue';



</script>
<template>
<main>
    <h2>Properties</h2>

    <div class="properties__properties">
        <PropertyComponent />
        <button class="btn-primary">Add Property</button>
    </div>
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