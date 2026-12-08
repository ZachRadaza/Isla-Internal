<script setup>
import { ref, watch } from 'vue';
import InputLabel from '../../components/global/InputLabel.vue';
import ExistingProperty from '../../components/properties/ExistingProperty.vue';
import RoomEdit from '../../components/properties/RoomEdit.vue';
import useBusinessMember from '../../composables/useBusinessMember.js';
import useProperties from '../../composables/useProperties.js';

const ROOM_TABS = Object.freeze({
    'CONTENT': 'content',
    'ORDER': 'order'
});

const { currentBusinessId } = useBusinessMember();
const { currentProperty } = useProperties();

const name = ref('');
const address = ref('');
const rooms = ref([]);

const roomTab = ref(ROOM_TABS.CONTENT);

watch(currentProperty, (property) => {
    if(!property)
        return;

    name.value = property?.name;
    address.value = property?.address;

    if(property?.rooms.length > 0)
        rooms.value = structuredClone(property?.rooms);
});

function updateProperty(){
    console.log(rooms.value);
}

function createRoom(){
    const room = {
        propertyId: currentBusinessId.value,
        name: '',
        checklist: []
    };

    rooms.value.push(room);
}

</script>
<template>
<ExistingProperty>
    <form @submit.prevent="updateProperty" class="property-edit">
        
        <div class="property-edit__title">
            <h2>Editing Property</h2>
            <button
                class="btn-primary"
                type="submit"
            >
                Save Changes
            </button>
        </div>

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
                <RoomEdit v-for="room in rooms" :room />

                <button 
                    class="btn-primary"
                    @click="createRoom"    
                    type="button"
                >
                    Add Room
                </button>
            </div>

            <ol 
                v-if="roomTab === ROOM_TABS.ORDER"
                class="property-edit__room-order"    
            >
                <li v-for="room in rooms">
                    <div class="property-edit__room-order-item">
                        <h4>{{ room.name }}</h4>

                        <div class="property-edit__room-order-btns">
                            <button>
                                up
                            </button>
                            <button>
                                down
                            </button>
                            <button>
                                delete
                            </button>
                        </div>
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

.property-edit__room-order-btns{
    display: flex;
    flex-direction: row;
    gap: var(--space-3);
}

</style>