<script setup>
import { ref } from 'vue';
import Dialog from '../global/Dialog.vue';

const dialog = ref(null);

function openDialog(){
    dialog.value?.openDialog();
}

function closeDialog(){
    dialog.value?.closeDialog();
    onDialogClose();
}

function onDialogClose(){
    window.location.reload();
}

defineExpose({
    openDialog
});
</script>
<template>
    <Dialog 
        title="Duplicate Email"
        ref="dialog"
        @dialog-closed="onDialogClose"
    >
        <p>Included email already existed. Please try again</p>

        <button 
            class="btn-primary"
            @click="closeDialog"
        >
            Close
        </button>
    </Dialog>
</template>
<style scoped>
</style>