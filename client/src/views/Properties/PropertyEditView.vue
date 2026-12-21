<script setup>
import { ref, toRaw, watch } from 'vue';
import InputLabel from '../../components/global/InputLabel.vue';
import ExistingProperty from '../../components/properties/ExistingProperty.vue';
import RoomEdit from '../../components/properties/RoomEdit.vue';
import useBusinessMember from '../../composables/useBusinessMember.js';
import useProperties from '../../composables/useProperties.js';
import ListMoverButtons from '../../components/properties/ListMoverButtons.vue';
import LoadingButton from '../../components/global/LoadingButton.vue';
import { updateProperty } from '../../services/properties.js';
import AddIcon from '../../components/icons/AddIcon.vue';
import SaveIcon from '../../components/icons/SaveIcon.vue';

const ROOM_TABS = Object.freeze({
    'CONTENT': 'content',
    'ORDER': 'order'
});

const { currentBusinessId } = useBusinessMember();
const { currentProperty, loadProperty } = useProperties();

const name = ref('');
const address = ref('');
const rooms = ref([]);
const roomsDeleted = ref([]);
const roomTab = ref(ROOM_TABS.CONTENT);

const loading = ref(false);
const error = ref(false);

watch(currentProperty, (property) => {
    if(!property)
        return;

    name.value = property?.name;
    address.value = property?.address;

    if(property?.rooms.length > 0)
        rooms.value = structuredClone(toRaw(property?.rooms));
});

function createRoom(){
    const room = {
        _id: crypto.randomUUID(),
        propertyId: currentBusinessId.value,
        name: '',
        checklist: [],
        newRoom: true
    };

    rooms.value.push(room);
}

function addToDeletedRooms(room){
    if(!room?.newRoom) 
        roomsDeleted.value.push(room._id);
}

async function saveProperty(){
    if(!currentBusinessId.value){
        error.value = 'Invalid Business Id';
        return;
    }

    if(!currentProperty.value?._id){
        error.value = 'Invalid Property';
        return;
    }

    loading.value = true;
    try{
        const roomsToSave = [];

        rooms.value.forEach((room, indexRoom) => {
            const roomCopy = structuredClone(toRaw(room));
            roomCopy.order = indexRoom;
            if(room?.newRoom){
                delete roomCopy.newRoom;
                delete roomCopy._id;
            }

            roomCopy.checklist.forEach((item, indexItem) => {
                if(item?.newItem){
                    delete item._id;
                    delete item.newItem
                }
                item.order = indexItem;
            });

            roomsToSave.push(roomCopy);
        });

        const property = {
            name: name.value,
            address: address.value,
            rooms: roomsToSave,
            roomsDeleted: toRaw(roomsDeleted.value)
        };

        await updateProperty(currentBusinessId.value, currentProperty.value?._id, property);
        await loadProperty(currentBusinessId.value, currentProperty.value?._id);

        error.value = null;
    } catch(e){
        error.value = e.message;
    } finally{
        loading.value = false;
    }
}

</script>
<template>
<ExistingProperty>
    <form @submit.prevent="saveProperty" class="property-edit">
        
        <div class="property-edit__title">
            <h2>Editing Property</h2>

            <div class="property-edit__title-btns">
                <RouterLink
                    class="btn"
                    :to="`/properties/content/${currentProperty?._id}`"
                    type="button"
                >
                    View Property
                </RouterLink>

                <LoadingButton
                    class="btn-primary btn-icon-text"
                    type="submit"
                    :loading
                >
                    <SaveIcon />
                    Save Changes
                </LoadingButton>
            </div>
        </div>

        <p v-if="error" class="error">{{ error }}</p>

        <div class="property-edit__info">
            <h3 class="property-edit__header property-edit__header-txt">Base Info</h3>

            <div class="property-edit__info-inputs">
                <InputLabel
                    label="Name" 
                    v-model="name"
                    required
                />

                <InputLabel
                    label="Address (optional)"
                    v-model="address"
                />
            </div>
        </div>

        <div class="property-edit__rooms">
            <div class="property-edit__rooms-header property-edit__header">
                <h3 class="property-edit__header-txt">Rooms</h3>

                <div class="property-edit__rooms-tabs">
                    <button
                        v-for="tab in Object.values(ROOM_TABS)"
                        :key="tab"
                        @click="roomTab = tab"
                        type="button"
                        :class="{ 'btn-primary': roomTab === tab}"
                        class="property-edit__rooms-tab"
                    >
                        {{ tab }}
                    </button>
                </div>
            </div>

            <div 
                v-if="roomTab === ROOM_TABS.CONTENT"
                class="property-edit__room-content"
            >
                <RoomEdit v-for="room in rooms" :key="room._id" :room />

                <button 
                    class="btn-primary btn-icon-text"
                    @click="createRoom"    
                    type="button"
                >
                    <AddIcon />
                    Add Room
                </button>
            </div>

            <ol 
                v-if="roomTab === ROOM_TABS.ORDER"
                class="property-edit__room-order"    
            >
                <li v-for="(room, index) in rooms" :key="room?._id">
                    <div class="property-edit__room-order-item">
                        <h4>{{ room.name }}</h4>

                        <ListMoverButtons 
                            :list="rooms"
                            :index
                            :item="room"
                            @list-updated="(list) => rooms = toRaw(list)"
                            @deleted-item="addToDeletedRooms"
                        />
                    </div>
                </li>
            </ol>
        </div>
    </form>
</ExistingProperty>
</template>
<style scoped>

.property-edit{
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
}

.property-edit__title{
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-start;
}

.property-edit__title-btns{
    display: flex;
    flex-direction: row;
    gap: var(--space-3);
}

.property-edit__header{
    border-bottom: var(--border-wd-lg) solid var(--color-black);
}

.property-edit__header-txt{
    padding: var(--space-3);
}

.property-edit__info{
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
}

.property-edit__info-inputs{
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
}

.property-edit__rooms{
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
}

.property-edit__rooms-header{
    display: flex;
    flex-direction: row;
    gap: var(--space-7);
    align-items: flex-end;
}

.property-edit__rooms-tabs{
    display: flex;
    flex-direction: row;
    gap: var(--space-2);
    align-items: flex-end;

}

.property-edit__rooms-tab{
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
    border-bottom: 0;
}

.property-edit__room-content{
    display: flex;
    flex-direction: column;
}

.property-edit__room-order-item{
    display: flex;
    flex-direction: row;
    gap: var(--space-3);
    justify-content: space-between;
    align-items: center;
    margin: var(--space-3) 0;
}

</style>