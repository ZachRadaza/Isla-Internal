<script setup>
import { ref } from 'vue';
import EyeIcon from '../icons/EyeIcon.vue';
import EyeHiddenIcon from '../icons/EyeHiddenIcon.vue';

defineOptions({ 
    inheritAttrs: false
});

const input = defineModel();
const hidden = ref(true);


</script>
<template>
    <div class="password-input">
        <label class="password-input__label">Password</label>
        <div class="password-input__cont">
            <input 
                class="password-input__input"
                :type="hidden ? 'password' : 'text'"
                v-bind="$attrs"
                v-model="input"
            />
            <button 
                class="btn-icon-text btn-no-bg password-input__btn"
                @click="hidden = !hidden"
            >
                <EyeIcon v-if="!hidden"/>
                <EyeHiddenIcon v-else/>
            </button>
        </div>
    </div>
</template>
<style scoped>

.password-input{
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    border: var(--border-wd-lg) solid var(--color-black);
    border-radius: var(--border-rd-md);
    padding: var(--space-3);
}

.password-input:is(:hover, :focus-visible){
    border-color: var(--color-grey-dark);
    color: var(--color-grey-dark);
}

.password-input:has(:focus){
    border-color: var(--color-blue);
    color: var(--color-blue);
}

.password-input:has(:invalid){
    border-color: var(--color-red);
    color: var(--color-red);
}

.password-input__label{
    font-size: var(--font-size-sm);
    font-family: var(--font-heading);
    text-transform: uppercase;
    font-weight: var(--font-weight-lg);
    color: inherit;
}

.password-input__cont{
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
}

.password-input__input{
    border: none;
    padding: 0;
    border-radius: 0;
    width: 100%;
    box-sizing: border-box;
}

.password-input__btn{
    padding: 0;
}

</style>