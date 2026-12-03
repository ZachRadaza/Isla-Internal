<script setup>
import { ref } from 'vue';
import Dialog from '../global/Dialog.vue';
import InputLabel from '../global/InputLabel.vue';
import LoadingButton from '../global/LoadingButton.vue';
import { insertProperty } from '../../services/properties.js';
import useBusinessMember from '../../composables/useBusinessMember.js';
import useProperties from '../../composables/useProperties.js';

const { currentBusinessId } = useBusinessMember();
const { properties } = useProperties();

const dialog = ref(null);
const name = ref('');
const address = ref('');
const loading = ref(false);
const error = ref(null);

function openDialog(){
    name.value = '';
    address.value = '';
    dialog.value.openDialog();
}

async function addProperty(){
    loading.value = true;
    
    try{
        const { property } = await insertProperty(currentBusinessId.value, { name: name.value, address: address.value });
        
        properties.value.push(property);
        //redirect with property._id
        console.log(property);
        dialog.value?.closeDialog();
    } catch(e){
        error.value = e.message;
    } finally{
        loading.value = false;
    }
}

defineExpose({
    openDialog
});
</script>
<template>
    <Dialog ref="dialog" title="Add Property">
        <form @submit.prevent="addProperty" class="add-property__form">
            <p v-if="error" class="error">{{ error }}</p>

            <InputLabel
                label="Name" 
                v-model="name"
                required
            />
            <InputLabel 
                label="Address (Optional)" 
                v-model="address"
            />

            <LoadingButton 
                type="submit" 
                class="btn-primary"
                :loading
            >
                Add
            </LoadingButton>
        </form>
    </Dialog>
</template>
<style scoped>

.add-property__form{
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
}

</style>