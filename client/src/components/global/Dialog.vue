<script setup>
import { ref } from 'vue';

defineProps({
    title:{
        type: String,
        default: ''
    }
});

const dialog = ref(null);

function openDialog(){
    dialog.value?.showModal();
}

function closeDialog(){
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
        >
            Close
        </button>

        <h3 v-if="title">{{ title }}</h3>

        <slot />
    </dialog>
</template>
<style scoped>

body:has(dialog[open]) {
  overflow: hidden;
}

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
    min-height: 200px;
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
    top: var(--space-5);
    right: var(--space-5);
}

</style>