<script setup>
import { ref } from 'vue';
import Dialog from '../components/global/Dialog.vue';
import PropertyComponent from '../components/properties/PropertyComponent.vue';
import InputLabel from '../components/global/InputLabel.vue';

const addPropertyDialog = ref(null);


function openAddPropertyDialog(){
    addPropertyDialog.value.openDialog();
}

async function addProperty(){

}

</script>
<template>
<main>
    <h2>Properties</h2>

    <div class="properties__properties">
        <PropertyComponent />
    </div>

    <button class="btn-primary" @click="openAddPropertyDialog">Add Property</button>

    <Dialog ref="addPropertyDialog" title="Add Property">
        <form @submit.prevent="addProperty" class="add-property__form">
            <InputLabel label="Name"/>
            <InputLabel label="Address (Optional)" />

            <button type="submit" class="btn-primary">Add</button>
        </form>
    </Dialog>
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

.add-property__form{
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
}

</style>