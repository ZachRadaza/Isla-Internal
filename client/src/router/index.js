import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import StylesView from "../views/StylesView.vue";
import WalkthroughView from "../views/WalkthroughView.vue";
import ToDoView from "../views/ToDoView.vue";
import AccountView from "../views/Account/AccountView.vue";
import AccountLoginView from "../views/Account/AccountLoginView.vue";
import AccountRegisterView from "../views/Account/AccountRegisterView.vue";
import useUser from "../composables/useUser.js";
import BusinessView from "../views/BusinessView.vue";
import PropertiesView from "../views/Properties/PropertiesView.vue";
import PropertyContentView from "../views/Properties/PropertyContentView.vue";
import PropertyEditView from "../views/Properties/PropertyEditView.vue";

const router = createRouter({
    history: createWebHistory(),
    routes: [
        //main views
        { path: '/', component: HomeView},
        { path: '/walkthrough', component: WalkthroughView},
        { path: '/todo', component: ToDoView},

        //account views
        { path: '/account', component: AccountView},
        { path: '/login', component: AccountLoginView},
        { path: '/register', component: AccountRegisterView},

        // business views
        { path: '/business', component: BusinessView},

        // properties view
        { path: '/properties', component: PropertiesView },
        { path: '/properties/content/:propertyId', component: PropertyContentView },
        { path: '/properties/edit/:propertyId', component: PropertyEditView },

        //hidden or to delete
        { path: '/styles', component: StylesView}
    ],
});

router.beforeEach((to, from) => {
    if(to.path === '/account'){
        const { isLoggedIn } = useUser();

        if(!isLoggedIn.value)
            return { path: '/login' };
    }
});

export default router;