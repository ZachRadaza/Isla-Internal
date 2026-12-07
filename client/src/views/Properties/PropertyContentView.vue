<script setup>
import ExistingProperty from '../../components/properties/ExistingProperty.vue';
import useProperties from '../../composables/useProperties.js';

const { currentProperty } = useProperties();

</script>
<template>
    <ExistingProperty>
        {{ currentProperty }}


    </ExistingProperty>
</template>
<style scoped>
</style>