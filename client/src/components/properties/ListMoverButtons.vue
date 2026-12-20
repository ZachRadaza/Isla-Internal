<script setup>
import { toRaw } from 'vue';
import FullArrowIcon from '../icons/FullArrowIcon.vue';
import TrashIcon from '../icons/TrashIcon.vue';


const { list, deletedList, index, item } = defineProps({
    list: {
        type: Array,
        required: true
    },
    index: {
        type: Number,
        required: true
    },
    item: {
        type: Object,
        required: true
    }
});

const emit = defineEmits(['list-updated', 'deleted-item']);

async function itemUp(itemId){
    if(index < 0)
        return;

    const cleared = itemDeleteHelper(itemId);
    const moved = cleared.toSpliced(index - 1, 0, toRaw(item));
    emit('list-updated', moved);
}

function itemDown(itemId){
    if(index >= list.length)
        return;

    const cleared = itemDeleteHelper(itemId);
    const moved = cleared.toSpliced(index + 1, 0, toRaw(item));
    emit('list-updated', moved);
}

function itemDelete(itemId){
    const updatedList = itemDeleteHelper(itemId);
    emit('list-updated', updatedList);
    emit('deleted-item', toRaw(item));
}

function itemDeleteHelper(itemId){
    return toRaw(list).filter((item) => item._id !== itemId);
}

</script>
<template>
    <div class="list-mover-btns">
        <button 
            v-if="index !== 0" 
            @click="itemUp(item?._id)"
            type="button"
            class="btn-icon"
        >
            <FullArrowIcon />
        </button>
        <button 
            v-if="index !== list.length - 1" 
            @click="itemDown(item?._id)"
            type="button"  
            class="btn-icon"  
        >
            <FullArrowIcon class="list-mover-btns__down-arrow"/>
        </button>
        <button 
            @click="itemDelete(item._id)"
            type="button"
            class="btn-icon"
        >
            <TrashIcon class="list-mover-btns__trash"/>
        </button>
    </div>
</template>
<style scoped>

.list-mover-btns{
    display: flex;
    flex-direction: row;
    gap: var(--space-1);
}

.list-mover-btns__down-arrow{
    rotate: 180deg;
}

.list-mover-btns__trash{
    fill: var(--color-red);
}

.list-mover-btns__trash:is(:hover, :focus-visible){
    opacity: 0.85;
}
</style>