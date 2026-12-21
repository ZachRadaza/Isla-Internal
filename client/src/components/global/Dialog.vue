<script setup>
import { ref } from 'vue';
import CloseIcon from '../icons/CloseIcon.vue';

defineProps({
    title:{
        type: String,
        default: ''
    }
});

const emit = defineEmits(['dialogClosed']);

const dialog = ref(null);

function openDialog(){
    dialog.value?.showModal();
}

function closeDialog(){
    emit('dialogClosed');
    dialog.value?.close();
}

defineExpose({
    openDialog,
    closeDialog
});

</script>
<template>
    <dialog ref="dialog">
        <button 
            @click="closeDialog" 
            id="dialog__close" 
            type="button"
            class="btn-icon"
        >
            <CloseIcon />
        </button>

        <h3 v-if="title">{{ title }}</h3>

        <slot />
    </dialog>
</template>
<style scoped>

dialog[open]{
    opacity: 1;
    transform: translateY(0);
    display: flex;
}

dialog{
    opacity: 0;
    border-radius: var(--border-rd-lg);
    border: var(--border-wd-lg) solid var(--color-black);
    padding: var(--space-5);
    display: none;
    flex-direction: column;
    gap: var(--space-5);
    min-width: 400px;
    min-height: 100px;
    background: var(--color-white);

    transition: transform 400ms ease, opacity 100ms ease;
}

@starting-style {
    dialog[open]{
        opacity: 0;
        transform: translateY(var(--space-5));
    }
}

#dialog__close{
    position: absolute;
    top: var(--space-4);
    right: var(--space-4);
}

</style>