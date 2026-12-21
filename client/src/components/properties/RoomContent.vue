<script setup>
import { ref } from 'vue';
import DropdownButton from '../global/DropdownButton.vue';

defineProps({
    room: {
        type: Object,
        required: true
    }
});

const isOpen = ref(false);

</script>
<template>
<div class="room-content">
    <DropdownButton 
        :is-open="isOpen" 
        @click="isOpen = !isOpen" 
        class="room-content__btn"
    >
        <h4 class="room-content__btn-name">{{ room.name }}</h4>
    </DropdownButton>
    <Transition name="checklist">
        <ol v-if="isOpen" class="room-content__checklist">
            <li v-for="item in room?.checklist">
                <button
                    class="btn-no-bg room-content__item"
                >
                    {{ item?.content }}
                </button>
            </li>
        </ol>
    </Transition>
</div>
</template>
<style scoped>

.room-content{
    display: flex;
    flex-direction: column;
    gap: 0;
    margin: var(--space-2) 0;
    padding: var(--space-2);
}

.room-content__btn:is(:hover, :focus-visible) .room-content__btn-name{
    color: var(--color-blue);
}

.room-content__checklist{
    display: flex;
    flex-direction: column;
    margin: 0;
    border: var(--border-wd-sm) solid var(--color-black);
    border-top: none;
    border-bottom-left-radius: var(--border-rd-sm);
    border-bottom-right-radius: var(--border-rd-sm);
    gap: var(--space-1);
    background: var(--color-grey-light);
}

.room-content__item{
    text-align: left;
    box-sizing: border-box;
    width: 100%;
}

.room-content__item:is(:hover, :focus-visible){
    color: var(--color-blue);
}

</style>