<script setup>
import { nextTick, ref } from 'vue';
import DropdownButton from '../global/DropdownButton.vue';
import ListMoverButtons from './ListMoverButtons.vue';
import EditIcon from '../icons/EditIcon.vue';
import AddIcon from '../icons/AddIcon.vue';

const { room } = defineProps({
    room: {
        type: Object,
        required: true
    }
});

const dropdownOpen = ref(false);
const editingRoomName = ref(false);

addEmptyItem();

function addEmptyItem(){
    if(room.checklist.length > 0)
        return;

    createItem();
}

async function createItem(itemId){
    const newItemId = crypto.randomUUID();
    const item = {
        _id: newItemId,
        content: '',
        newItem: true
    };

    if(itemId === -1 || !itemId)
        room.checklist.push(item);
    else {
        const { index } = findItemIndex(itemId);
        room.checklist.splice(index + 1, 0, item);
    }
    
    await nextTick();

    const itemInput = document.querySelector(`[data-item-id="${newItemId}"] input`);
    itemInput?.focus();
}

function findItemIndex(itemId){
    for(let i = 0; i < room.checklist.length; i++){
        if(itemId === room.checklist[i]?._id)
            return { index: i, item: room.checklist[i] };
    }

    return { index: -1, item: null };
}

function addToRemovedChecklist(item){
    room.checklistItemsDeleted ??= [];
    
    if(!item?.newItem)
        room.checklistItemsDeleted.push(item._id);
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
                    v-if="editingRoomName"
                    placeholder="Room Name"
                    v-model="room.name"
                    class="room-edit__name"
                    @click.stop
                    @keydown.enter.prevent
                    required
                />
                <h4 v-else class="room-edit__name">{{ room.name }}</h4>

                <button
                    class="btn-primary btn-icon-text"
                    @click.stop="editingRoomName = !editingRoomName"
                    type="button"
                >
                    <EditIcon />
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
                        :data-item-id="item._id"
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
                            
                            <ListMoverButtons 
                                :index
                                :item="item"
                                :list="room.checklist"
                                @list-updated="(list) => room.checklist = list"
                                @deleted-item="addToRemovedChecklist"
                            />
                        </div>
                    </li>
                </TransitionGroup>

                <button
                    class="btn-primary room-edit__add-btn btn-icon-text"
                    @click="createItem()"
                    type="button"
                >
                    <AddIcon />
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
    align-items: flex-end;
    width: 100%;
}

.room-edit__name{
    text-align: start;
    font-weight: var(--font-weight-lg);
    width: clamp(150px, 40vw, 600px);
    text-transform: uppercase;
    letter-spacing: 0.1em;
}

.room-edit__name:is(h4){
    padding: var(--space-3);
}

.room-edit__name:is(input){
    border-color: var(--color-grey-dark);
    background: var(--color-grey-light);
    font-family: var(--font-heading);
    padding: none;
}

.room-edit__name:invalid{
    border-color: var(--color-red);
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
    cursor: text;
}

.room-edit__add-btn{
    margin: var(--space-3);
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