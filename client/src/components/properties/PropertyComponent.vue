<script setup>

const { property } = defineProps({
    property: {
        type: Object,
        required: true
    }
});

const emits = defineEmits(['deleteProperty']);

function deleteProperty(){
    emits('deleteProperty', property);
}

</script>
<template>
    <div class="property-comp">
        <div class="property-comp__header">
            <div class="property-comp__header-info">
                <h4 class="property-comp__name">{{ property?.name }}</h4>
                <p class="sub-text">{{ property?.address }}</p>
            </div>

            <div class="property-comp__header-btns">
                <RouterLink 
                    class="btn" 
                    :to="`/properties/edit/${property?._id}`"    
                >
                    Edit
                </RouterLink>
                <button @click="deleteProperty">Delete</button>
            </div>
        </div>

        <div class="property-comp__actions">
            <RouterLink 
                class="btn btn-primary"
                :to="`/properties/content/${property?._id}`"    
            >
                View
            </RouterLink>
            <button class="btn-primary">Past Walkthroughs</button>
        </div>
    </div>
</template>
<style scoped>

.property-comp{
    display: flex;
    flex-direction: column;
    padding: var(--space-4);
    border: var(--border-wd-lg) solid var(--color-black);
    border-radius: var(--border-rd-md);
    gap: var(--space-6);
    background: var(--color-white);
    transition: border 100ms ease;
}

.property-comp:hover{
    border-color: var(--color-blue);
}

.property-comp__header{
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
}

.property-comp__header-info{
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    align-items: flex-start;
}

.property-comp:hover .property-comp__name{
    color: var(--color-blue);
}

.property-comp__header-btns{
    display: flex;
    flex-direction: row;
    gap: var(--space-2);
}

.property-comp__actions{
    display: flex;
    flex-direction: row;
    gap: var(--space-2);
}

</style>