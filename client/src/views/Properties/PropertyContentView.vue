<script setup>
import EditIcon from '../../components/icons/EditIcon.vue';
import ExistingProperty from '../../components/properties/ExistingProperty.vue';
import RoomContent from '../../components/properties/RoomContent.vue';
import useProperties from '../../composables/useProperties.js';

const { currentProperty } = useProperties();

</script>
<template>
    <ExistingProperty>
        <div class="property-content">
            <div class="property-content__header">
                <div class="property-content__header-content">
                    <h2>{{ currentProperty?.name }}</h2>
                    <p class="propery-content__header-address" v-if="currentProperty?.address">{{ currentProperty.address }}</p>
                </div>

                <div class="property-content__header-btns">
                    <RouterLink 
                        class="btn btn-icon-text"
                        :to="`/properties/edit/${currentProperty?._id}`"
                    >
                        <EditIcon />    
                        Edit
                    </RouterLink>

                    <RouterLink
                        class="btn btn-primary btn-icon-text"
                        :to="`/`"
                    >
                        View Past Walkthroughs
                    </RouterLink>
                </div>
            </div>

            <div class="property-content__rooms">
                <h3 class="property-content__rooms-header">
                    Rooms
                </h3>
                <div class="property-content__rooms-list">
                    <RoomContent v-for="room in currentProperty?.rooms" :key="room._id" :room/>
                </div>
            </div>
        </div>
    </ExistingProperty>
</template>
<style scoped>

.property-content{
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
}

.property-content__header{
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-start;
}

.property-content__header-content{
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
}

.propery-content__header-address{
    color: var(--color-grey-dark);
}

.property-content__header-btns{
    display: flex;
    flex-direction: row;
    gap: var(--space-2);
}

.property-content__rooms{
    display: flex;
    flex-direction: column;
}

.property-content__rooms-header{
    border-bottom: var(--border-wd-lg) solid var(--color-black);
    padding: var(--space-3);
}

.property-content__rooms-list{
    display: flex;
    flex-direction: column;
}
</style>