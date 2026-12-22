<script setup>
import { computed, nextTick, ref, toRaw } from 'vue';
import { getBusinessMembers, getRoles, getVerifiedEmails, updateBusinessMembers, updateVerifiedEmails } from '../services/business';
import useBusinessMember from '../composables/useBusinessMember';
import useUser from '../composables/useUser';
import LoadingButton from '../components/global/LoadingButton.vue';
import LoadingOverlay from '../components/global/LoadingOverlay.vue';
import useBusiness from '../composables/useBusiness.js';
import SaveIcon from '../components/icons/SaveIcon.vue';
import EditIcon from '../components/icons/EditIcon.vue';
import DuplicateEmailDialog from '../components/business/DuplicateEmailDialog.vue';
import AddIcon from '../components/icons/AddIcon.vue';

const ROLE_OWNER = 'owner';

const { currentBusinessId, member } = useBusinessMember();
const { userBusinesses } = useBusiness();
const { runOnUserLoad } = useUser();

const currentBusiness = computed(() => userBusinesses.value.find((business) => business._id === currentBusinessId.value));
const canEditMembers = computed(() => member.value?.permissions.includes('manage_members') ?? false);
const canInviteMembers = computed(() => member.value?.permissions.includes('invite_members') ?? false);

const roles = ref([]);

const businessMembers = ref([]);
const businessMembersDisplayed = ref([]);
const owner = computed(() => businessMembers.value.find(member => member.role === ROLE_OWNER));
const isBusinessMembersEditing = ref(false);
const loadingMember = ref(false);
const errorMember = ref(null);

const verifiedEmails = ref([]);
const verifiedEmailsDisplayed = ref([]);
const verifiedEmailsDeleted = ref([]);
const isVerifiedEmailsEditing = ref(false);
const loadingEmail = ref(false);
const errorEmail = ref(null);
const duplicateEmailDialog = ref(null);

runOnUserLoad(() => {
    if(!currentBusinessId.value)
        return;

    loadRoles();
    loadBusinessMembers();
    loadVerifiedEmails();
});

async function loadRoles(){
    try{
        const { roles: loadedRoles } = await getRoles();
        roles.value = loadedRoles;

    } catch(e){
        console.warn(e);
    }
}

async function loadBusinessMembers(){
    loadingMember.value = true;
    
    try{
        const { businessMembers: members } = await getBusinessMembers(currentBusinessId.value);
        businessMembers.value = members;
        businessMembersDisplayed.value = structuredClone(members);

        errorMember.value = null;
    } catch(e){
        errorMember.value = e;
    } finally{
        loadingMember.value = false;
    }
}

function cancelBusinessMembers(){
    businessMembersDisplayed.value = structuredClone(toRaw(businessMembers.value));
    isBusinessMembersEditing.value = false;
}

async function saveBusinessMember(){
    loadingMember.value = true;

    try{
        const members = businessMembersDisplayed.value
            .filter((mem) => mem.edited)
            .map((mem) => {
                return {
                    _id: mem._id,
                    businessId: mem.businessId,
                    role: mem.role
                };
            });

        await updateBusinessMembers(currentBusinessId.value, { members, deletedMembers: [] });

        errorMember.value = null;
    } catch(error){
        errorMember.value = error.message;
    } finally{
        loadingMember.value = false;
        isBusinessMembersEditing.value = false;
    }
}

async function loadVerifiedEmails(){
    if(!canInviteMembers.value)
        return;

    loadingEmail.value = true;

    try{
        const { verifiedEmails: emails } = await getVerifiedEmails(currentBusinessId.value);
        verifiedEmails.value = emails;
        verifiedEmailsDisplayed.value = structuredClone(emails);

        errorEmail.value = null;
    } catch(e){
        errorEmail.value = e.message;
    } finally{
        loadingEmail.value = false;
    }

}

async function addVerifiedEmail(index = -1){
    const newId = crypto.randomUUID();
    const verifiedEmail = {
        _id: newId, 
        email: '',
        newlyAdded: true
    };

    if(index === -1)
        verifiedEmailsDisplayed.value.push(verifiedEmail);
    else 
        verifiedEmailsDisplayed.value.splice(index + 1, 0, verifiedEmail);

    await nextTick();

    const newEmailInput = document.querySelector(`[data-verified-email="${newId}"] input`);
    newEmailInput?.focus();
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
        //duplicate email
        if(e.status === 409)
            duplicateEmailDialog.value.openDialog();
        else
            errorEmail.value = e.message;
        
    } finally{
        loadingEmail.value = false;
    }

    isVerifiedEmailsEditing.value = false;
}

function cancelVerifiedEmails(){
    verifiedEmailsDisplayed.value = structuredClone(toRaw(verifiedEmails.value));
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
                    <h3>Members</h3>
                    <div class="business__members-header-options" v-if="canEditMembers">
                        <button 
                            v-if="!isBusinessMembersEditing"
                            @click="isBusinessMembersEditing = !isBusinessMembersEditing"
                            class="btn-icon-text"
                        >
                            <EditIcon />
                            Edit
                        </button>

                        <template v-else>
                            <button @click="cancelBusinessMembers">Cancel</button>
                            <LoadingButton
                                @click="saveBusinessMember"
                                class="btn-primary btn-icon-text"
                                :loading="loadingMember"
                            >
                                <SaveIcon />
                                Save
                            </LoadingButton>
                        </template>
                    </div>
                </div>
                <ol class="business__members-list">
                    <LoadingOverlay :loading="loadingMember" />
                    <li
                        v-for="member in businessMembersDisplayed"
                        :key="member._id"
                    >
                        <div class="business__members-item">
                            <div class="business__members-item-name">
                                <h4>{{ member.firstName }} {{ member.lastName }}</h4>
                                <span class="business__members-item-role">{{ member.role }}</span>
                            </div>

                            <!-- Role -->
                            <select 
                                v-if="isBusinessMembersEditing" 
                                v-model="member.role" 
                                @change="member.edited = true"
                                :disabled="member.role === ROLE_OWNER"
                            >
                                <option 
                                    v-for="role in roles" 
                                    :key="role"
                                    :value="role"
                                    :disabled="role === ROLE_OWNER"
                                >
                                    {{ role }}
                                </option>
                            </select>
                        </div>
                    </li>
                </ol>
            </div>

            <!-- Verified Emails -->
            <div class="business__verified-emails" v-if="canInviteMembers">
                <!-- Verified Emails header-->
                <div class="business__verified-emails-header">
                    <h3>Verified Email Invitations</h3>

                    <!-- Verified Email Header btns -->
                    <button
                        v-if="!isVerifiedEmailsEditing"
                        @click="isVerifiedEmailsEditing = !isVerifiedEmailsEditing"
                        class="btn-icon-text"
                    >
                        <EditIcon />
                        Edit
                    </button>
                    <div v-else class="business__verified-emails-header-btns">
                        <button @click="cancelVerifiedEmails">
                            Cancel
                        </button>
                        <LoadingButton 
                            class="btn-primary btn-icon-text" 
                            :loading="loadingEmail"
                            @click="saveVerifiedEmails"
                        >
                            <SaveIcon />
                            Save
                        </LoadingButton>
                    </div>
                </div>

                <p class="error">{{ errorEmail }}</p>

                <!-- Verified Email list-->
                <ol class="business__verified-emails-list">
                    <LoadingOverlay :loading="loadingEmail" />
                    <div class="business__verified-emails-none" v-if="verifiedEmailsDisplayed.length === 0 && !isVerifiedEmailsEditing">
                        No Current Verified Emails
                    </div>

                    <li 
                        v-for="(email, index) in verifiedEmailsDisplayed" 
                        :key="email._id"
                        :data-verified-email="email?._id"
                    >
                        <input 
                            v-model="email.email" 
                            :disabled="!isVerifiedEmailsEditing"
                            @keyup.enter="addVerifiedEmail(index)"
                        />
                        <button @click="deleteVerifiedEmail(email)" v-if="isVerifiedEmailsEditing">
                            Delete
                        </button>
                    </li>
                    <button 
                        v-if="isVerifiedEmailsEditing"
                        id="business__add-email-btn"
                        class="btn-primary btn-icon-text"
                        @click="addVerifiedEmail(-1)"
                        type="button"
                    >
                        <AddIcon />
                        Add Email
                    </button>
                </ol>
            </div>
        </div>
        
        <DuplicateEmailDialog ref="duplicateEmailDialog"/>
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
    top: calc(var(--space-7) + var(--space-3));
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    align-self: start;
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

.business__verified-emails-list,
.business__members-list{
    margin: 0;
}

:is(.business__verified-emails-list, .business__members-list) li{
    margin: var(--space-2) 0;
    width: 100%;
}

.business__members-list li{
    padding: var(--space-2);
}

.business__members-item{
    display: flex;
    flex-direction: row;
    gap: var(--space-6);
    align-items: start;
}

.business__members-item-name{
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
}

.business__members-item-role{
    color: var(--color-blue);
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

#business__add-email-btn{
    width: 100%;
    box-sizing: border-box;
}

</style>