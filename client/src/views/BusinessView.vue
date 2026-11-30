<script setup>
import { computed, ref, watch } from 'vue';
import { getBusinessMembers, getVerifiedEmails, updateVerifiedEmails } from '../services/business';
import useBusinessMember from '../composables/useBusinessMember';
import useUser from '../composables/useUser';
import LoadingButton from '../components/global/LoadingButton.vue';
import LoadingOverlay from '../components/global/LoadingOverlay.vue';
import useBusiness from '../composables/useBusiness.js';

const { currentBusinessId, member } = useBusinessMember();
const { userBusinesses } = useBusiness();
const { userInitialized } = useUser();

const currentBusiness = computed(() => userBusinesses.value.find((business) => business._id === currentBusinessId.value));
const canEditMembers = computed(() => member.permissions?.includes('manage_members') ?? false);
const canInviteMembers = computed(() => member.permissions?.includes('invite_members') ?? false);

const businessMembers = ref([]);
const owner = computed(() => businessMembers.value.find(member => member.role === 'owner'));
const loadingMember = ref(false);
const errorMember = ref(null);

const verifiedEmails = ref([]);
const verifiedEmailsDisplayed = ref([]);
const verifiedEmailsDeleted = ref([]);
const isVerifiedEmailsEditing = ref(false);
const verifiedEmailToAdd = ref('');
const loadingEmail = ref(false);
const errorEmail = ref(null);

watch(userInitialized, () => {
    loadBusinessMembers();
    loadVerifiedEmails();
}, { immediate: true });

async function loadBusinessMembers(){
    if(!currentBusinessId.value)
        return;

    loadingMember.value = true;
    
    try{
        const { businessMembers: members } = await getBusinessMembers(currentBusinessId.value);
        businessMembers.value = members;

        errorMember.value = null;
    } catch(e){
        errorMember.value = e;
    } finally{
        loadingMember.value = false;
    }
}

async function loadVerifiedEmails(){
    if(!currentBusinessId.value || !canInviteMembers.value)
        return;

    loadingEmail.value = true;

    try{
        const { verifiedEmails: emails } = await getVerifiedEmails(currentBusinessId.value);
        verifiedEmails.value = emails;
        verifiedEmailsDisplayed.value = [...emails];

        errorEmail.value = null;
    } catch(e){
        errorEmail.value = e.message;
    } finally{
        loadingEmail.value = false;
    }

}

function addVerifiedEmail(){
    const verifiedEmail = {
        _id: crypto.randomUUID(), 
        email: verifiedEmailToAdd.value.toLowerCase(),
        newlyAdded: true
    };
    verifiedEmailsDisplayed.value.push(verifiedEmail);
    verifiedEmailToAdd.value = '';
}

function deleteVerifiedEmail(verifiedEmail){
    if(!verifiedEmail.newlyAdded)
        verifiedEmailsDeleted.value.push(verifiedEmail);

    verifiedEmailsDisplayed.value = verifiedEmailsDisplayed.value.filter((email) => email._id !== verifiedEmail._id);
}

async function saveVerifiedEmails(){
    loadingEmail.value = true;

    try{
        const emails = verifiedEmailsDisplayed.value.map((em) => {
            if(em.newlyAdded){
                delete em._id;
                delete em.newlyAdded;
            }

            return em;
        });

        await updateVerifiedEmails(currentBusinessId.value, { emails, deletedEmails: verifiedEmailsDeleted.value });

        window.location.reload();
    } catch(e){
        errorEmail.value = e;
    } finally{
        loadingEmail.value = false;
    }

    isVerifiedEmailsEditing.value = false;
}

function cancelVerifiedEmails(){
    verifiedEmailsDisplayed.value = [...verifiedEmails.value];
    isVerifiedEmailsEditing.value = false;
}

</script>
<template>
    <main>
        <div id="business__view-title">
            <h2 class="business__view-title">{{ currentBusiness?.name }}'s Info</h2>
            <h4 
                v-if="owner"
                class="business__view-owner"
            >
                Owner: {{ `${owner.firstName} ${owner.lastName}` }}
            </h4>
        </div>

        <!-- bidness info-->
        <div id="business__view-content">
            <!-- Members -->
            <div class="business__members">
                <div class="business__members-header">
                    <h4>Members</h4>
                    <div class="business__members-header-options">
                        <button>Sort</button>
                        <button>Filter</button>
                        <button v-if="canEditMembers">Edit Roles</button>
                    </div>
                </div>
                <ol class="business__members-list">
                    <LoadingOverlay :loading="loadingMember" />
                    <li
                        v-for="member in businessMembers"
                        :key="member._id"
                    >{{ member.firstName }} {{ member.lastName }}</li>
                </ol>
            </div>

            <!-- Verified Emails -->
            <div class="business__verified-emails" v-if="canInviteMembers">
                <!-- Verified Emails header-->
                <div class="business__verified-emails-header">
                    <h4>Verified Email Invitations</h4>

                    <!-- Verified Email Header btns -->
                    <button
                        v-if="!isVerifiedEmailsEditing"
                        @click="isVerifiedEmailsEditing = !isVerifiedEmailsEditing"
                    >
                        Edit
                    </button>
                    <div v-else class="business__verified-emails-header-btns">
                        <button @click="cancelVerifiedEmails">
                            Cancel
                        </button>
                        <LoadingButton 
                            class="btn-primary" 
                            :loading="loading"
                            @click="saveVerifiedEmails"
                        >
                            Save
                        </LoadingButton>
                    </div>
                </div>

                <!-- Verified Email list-->
                <ol class="business__verified-emails-list">
                    <LoadingOverlay :loading="loadingEmail" />
                    <div class="business__verified-emails-none" v-if="verifiedEmailsDisplayed.length === 0 && !isVerifiedEmailsEditing">
                        No Current Verified Emails
                    </div>

                    <li v-for="email in verifiedEmailsDisplayed" :key="email._id">
                        <input 
                            v-model="email.email" 
                            :disabled="!isVerifiedEmailsEditing"
                        />
                        <button @click="deleteVerifiedEmail(email)" v-if="isVerifiedEmailsEditing">
                            Delete
                        </button>
                    </li>
                    <!-- Adding one -->
                    <li v-if="isVerifiedEmailsEditing">
                        <input 
                            v-model="verifiedEmailToAdd" 
                            @keyup.enter="addVerifiedEmail"
                        />
                        <button 
                            @click="addVerifiedEmail"
                            class="btn-primary"
                            :disabled="verifiedEmailToAdd.length === 0"
                        >
                            Add Email
                        </button>
                    </li>
                </ol>
            </div>
        </div>        
    </main>
</template>
<style scoped>

main{
    position: relative;
    display: grid;
    grid-template-columns: 3fr 7fr;
    padding: var(--space-7);
    gap: var(--space-6);
}

#business__view-title{
    position: sticky;
    top: var(--space-7);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
}

#business__view-content{
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    width: 100%;
}

.business__verified-emails,
.business__members{
    display: flex;
    flex-direction: column;
}

.business__verified-emails-header,
.business__members-header{
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    border-bottom: var(--border-wd-sm) solid var(--color-black);
    padding: var(--space-3);
    align-items: end;
}

.business__verified-emails-header-btns,
.business__members-header-options
{
    display: flex;
    flex-direction: row;
    gap: var(--space-3);
}

.business__verified-emails-list{
    margin: 0;
}

.business__verified-emails-list li{
    margin: var(--space-2) 0;
    width: 100%;
}

.business__verified-emails-list li input{
    margin-right: var(--space-3);
    width: clamp(150px, 30vw, 500px);
}

.business__verified-emails-list li input:disabled{
    border-color: transparent;
}

.business__verified-emails-list li button{
    float: right;
}

.business__verified-emails-none{
    padding: var(--space-4);
}

</style>