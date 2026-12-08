<script setup>
import { ref } from 'vue';
import DropdownButton from '../global/DropdownButton.vue';

const { room } = defineProps({
    room: {
        type: Object,
        required: true
    }
});

const dropdownOpen = ref(false);
const editingRoomName = ref(true);

addEmptyItem();

function addEmptyItem(){
    if(room.checklist.length > 0)
        return;

    createItem();
}

function createItem(itemId){
    const item = {
        _id: crypto.randomUUID(),
        content: ''
    };

    if(itemId === -1 || !itemId)
        room.checklist.push(item);
    else {
        const { index } = findItemIndex(itemId);
        room.checklist.splice(index + 1, 0, item);
    }
}

async function itemUp(itemId){
    let { index, item } = findItemIndex(itemId);

    if(index < 0)
        return;

    itemDelete(itemId);
    room.checklist.splice(index - 1, 0, item);
}

function itemDown(itemId){
    let { index, item } = findItemIndex(itemId);

    if(index >= room.checklist.length)
        return;

    itemDelete(itemId);
    room.checklist.splice(index + 1, 0, item);
}

function itemDelete(itemId){
    room.checklist = room.checklist.filter((item) => item._id !== itemId);
}

function findItemIndex(itemId){
    for(let i = 0; i < room.checklist.length; i++){
        if(itemId === room.checklist[i]?._id)
            return { index: i, item: room.checklist[i] };
    }

    return { index: -1, item: null };
}

</script>
<template>
    <div class="room-edit">
        <DropdownButton
            type="button"
            label="Room"
            :is-open="dropdownOpen"
            @click="dropdownOpen = !dropdownOpen"
            class="room-edit__dropdown"
        >
            <div class="room-edit__dropdown-cont">
                <input 
                    placeholder="Room Name"
                    v-model="room.name"
                    class="room-edit__name"
                    :disabled="!editingRoomName"
                    @click.stop
                    @keydown.enter.prevent
                />
                <button
                    class="btn-primary"
                    @click.stop="editingRoomName = !editingRoomName"
                    type="button"
                >
                    Edit Room Name
                </button>
            </div>
        </DropdownButton>
        <Transition name="checklist">
            <ol
                class="room-edit__checklist" 
                v-if="dropdownOpen"
            >   
                <TransitionGroup name="item">
                    <li 
                        v-for="(item, index) in room.checklist" 
                        :key="item._id"
                    >
                        <div class="room-edit__checklist-item">
                            <span class="room-edit__checklist-num">{{ index + 1 }}.</span>
                            <input
                                placeholder="item"
                                v-model="item.content"
                                @keyup.enter="createItem(item?._id)"
                                @keydown.enter.prevent
                                @submit.prevent
                                class="room-edit-checklist-item-content"
                            />
                            
                            <button 
                                v-if="index !== 0" 
                                @click="itemUp(item?._id)"
                                type="button"
                            >
                                up
                            </button>
                            <button 
                                v-if="index !== room.checklist.length - 1" 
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
                    </li>
                </TransitionGroup>

                <button
                    class="btn-primary room-edit__add-btn"
                    @click="createItem()"
                    type="button"
                >
                    Add Item
                </button>
            </ol>
        </Transition>
    </div>
</template>
<style scoped>

.room-edit{
    display: flex;
    flex-direction: column;
    margin: var(--space-2) 0;
    padding: var(--space-2);
}

.room-edit__dropdown{
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-3);
}

.room-edit__dropdown-cont{
    display: flex;
    flex-direction: row;
    gap: var(--space-3);
    justify-content: space-between;
    width: 100%;
}

.room-edit__name{
    border-color: var(--color-grey-dark);
    text-align: start;
    background: var(--color-grey-light);
    padding: none;
    font-family: var(--font-heading);
    text-transform: uppercase;
    font-weight: var(--font-weight-lg);
    width: clamp(150px, 40vw, 600px);
    transition: background 100ms ease;
}

.room-edit__name:disabled{
    border-color: transparent;
    background: var(--color-white);
    cursor: pointer;
}

.room-edit__checklist{
    padding: 0;
    background: var(--color-grey-light);
    margin: 0;
    border: var(--border-wd-sm) solid var(--color-black);
    border-top: 0;
    border-bottom-left-radius: var(--border-rd-sm);
    border-bottom-right-radius: var(--border-rd-sm);
}

.room-edit__checklist li{
    list-style: none;
}

.room-edit__checklist-item{
    padding: var(--space-3) var(--space-4);
    border-bottom: var(--border-wd-sm) solid var(--color-grey-dark);
    display: flex;
    flex-direction: row;
    gap: var(--space-2);
    align-items: center;
}

.room-edit__checklist-num{
    width: var(--space-5);
}

.room-edit-checklist-item-content{
    width: 100%;
}

.room-edit__add-btn{
    margin: var(--space-3);
}

.room-edit__checklist-item-btns{
    display: flex;
    flex-direction: row;
    gap: var(--space-2);
    float: right;
}

/* Transition */
.checklist-enter-active,
.checklist-leave-active {
    overflow: hidden;
    transition: max-height 500ms ease;
}

.checklist-enter-from,
.checklist-leave-to {
    max-height: 0;
}

.checklist-enter-to,
.checklist-leave-from {
    max-height: 500px;
}

.item-enter-active,
.item-leave-active {
    transition: transform 150ms ease, opacity 100ms ease;
}

.item-enter-from,
.item-leave-to {
    opacity: 0;
    transform: translateX(var(--space-2));
}
</style>