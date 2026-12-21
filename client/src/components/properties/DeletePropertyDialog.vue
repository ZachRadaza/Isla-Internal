<script setup>
import { ref } from 'vue';
import Dialog from '../global/Dialog.vue';
import LoadingButton from '../global/LoadingButton.vue';
import { removeProperty } from '../../services/properties.js';
import useBusinessMember from '../../composables/useBusinessMember.js';
import useProperties from '../../composables/useProperties.js';

const { currentBusinessId } = useBusinessMember();
const { properties } = useProperties();

const dialog = ref(null);
const propertyToDelete = ref(null);

const loading = ref(false);
const error = ref(null);

function openDialog(property){
    propertyToDelete.value = property;
    dialog.value?.openDialog();
}

function closeDialog(){
    propertyToDelete.value = null;
    dialog.value?.closeDialog();
}

async function deleteProperty(){
    loading.value = true;
    try{
        await removeProperty(currentBusinessId.value, propertyToDelete.value._id);
        properties.value = properties.value.filter((property) => property._id !== propertyToDelete.value._id);

        closeDialog();
    } catch(e){
        error.value = e.message;
    } finally{
        loading.value = false;
    }
}

defineExpose({
    openDialog,
    closeDialog
});

</script>
<template>
    <Dialog ref="dialog" title="Delete Property">
        <div class="delete-property">
            <p>{{ `Are you sure you want to delete property ${propertyToDelete?.name}?` }}</p>

            <p v-if="error" class="error">{{ error }}</p>

            <div class="delete-property__btns">
                <LoadingButton 
                    :loading 
                    class="btn-primary delete-property__confirm"
                    @click="deleteProperty"
                >
                    Delete
                </LoadingButton>
                <button @click="dialog.closeDialog()">
                    Cancel
                </button>
            </div>
        </div>
    </Dialog>
</template>
<style scoped>

.delete-property{
    margin-top: var(--space-5);
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
}

.delete-property__btns{
    display: flex;
    flex-direction: row;
    gap: var(--space-4);
    align-items: center;
    justify-content: center;
}

.delete-property__confirm{
    background: var(--color-red);
    border: var(--color-red);
}

.delete-property__confirm:is(:hover, :focus-visible){
    opacity: 0.85;
}
</style>