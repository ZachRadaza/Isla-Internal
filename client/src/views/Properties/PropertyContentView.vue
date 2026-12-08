<script setup>
import ExistingProperty from '../../components/properties/ExistingProperty.vue';
import useProperties from '../../composables/useProperties.js';

const { currentProperty } = useProperties();

</script>
<template>
    <ExistingProperty>
        <div class="property-content__header">
            <h2>{{ currentProperty?.name }}</h2>
            <p v-if="currentProperty?.address">{{ currentProperty.address }}</p>
        </div>

        <div class="property-content__rooms">
            <h4>Rooms</h4>

            <div class="property-content__rooms-list">

            </div>
        </div>

        {{ currentProperty }}

    </ExistingProperty>
</template>
<style scoped>

.property-content__header{
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    margin-bottom: var(--space-5);
}

.property-content__rooms{
    
}
</style>