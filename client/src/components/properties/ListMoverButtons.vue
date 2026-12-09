<script setup>
import { toRaw } from 'vue';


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
        >
            up
        </button>
        <button 
            v-if="index !== list.length - 1" 
            @click="itemDown(item?._id)"
            type="button"    
        >
            down
        </button>
        <button 
            @click="itemDelete(item._id)"
            type="button"
        >
            delete
        </button>
    </div>
</template>
<style scoped>

.list-mover-btns{
    display: flex;
    flex-direction: row;
    gap: var(--space-3);
}

</style>