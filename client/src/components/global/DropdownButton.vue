<script setup>
import { watch } from 'vue';
import ArrowIcon from '../icons/ArrowIcon.vue';

defineProps({
    isOpen: {
        type: Boolean,
        required: true
    }
});

</script>
<template>
    <div 
        class="dropdown-btn btn-icon btn"
    >
        <slot />
        <ArrowIcon 
            class="dropdown-btn__arrow" 
            :class="{ 'open': isOpen }"    
        />
    </div>
</template>
<style scoped>

.dropdown-btn{
    border-bottom: var(--border-wd-sm) solid var(--color-black);
    border-radius: 0;
    display: flex;
    flex-direction: row;
    align-items: start;
    justify-content: space-between;
}

.dropdown-btn:is(:hover, :focus-visible){
    border-color: var(--color-blue);
}

.dropdown-btn__arrow{
    rotate: 270deg;
}

.dropdown-btn__arrow.open{
    rotate: 180deg;
}

</style>