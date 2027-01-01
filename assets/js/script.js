/* assets/js/script.js - FINAL LATE POLLING INTEGRATION - Late vs Late Versiyon */

import { Uppy, Dashboard, AwsS3 } from "https://releases.transloadit.com/uppy/v3.3.1/uppy.min.mjs";

// API URLs
const LOGIN_WORKFLOW_URL = 'https://ops.synqbrand.com/webhook/auth/login';
//Son
const WORDPRESS_CONNECT_AUTHORIZE_URL = 'https://ops.synqbrand.com/webhook/wordpress/connect-authorize';
const ONBOARDING_WORKFLOW_URL = 'https://ops.synqbrand.com/webhook/af26ffa3-b636-46cf-9135-05fe0de71aac';
const PRESIGNER_API_URL = 'https://presigner.synqbrand.com/generate-presigned-url';
const MAIN_POST_WORKFLOW_URL = 'https://ops.synqbrand.com/webhook/ee3b3bd2-ae44-47ae-812d-c97a41a62731'; 
const META_AD_GUIDE_WORKFLOW_URL = 'https://ops.synqbrand.com/webhook/meta-ads-campaign-request';
const APPROVE_MANUAL_POST_URL = 'https://ops.synqbrand.com/webhook/8596e58f-177e-4396-909a-cd4de4d5373c';
const R2_PUBLIC_BASE_URL = 'https://media.izmirarkadas.com';
const GET_PLATFORMS_URL = 'https://ops.synqbrand.com/webhook/e3b4673c-d346-4f09-a970-052526b6646e';
const GET_PENDING_POSTS_URL = 'https://ops.synqbrand.com/webhook/ac5496d2-7540-4db1-b7e1-a28c0e2320dc';
const PROCESS_APPROVAL_URL = 'https://ops.synqbrand.com/webhook/ef89b9df-469d-4329-9194-6805b12a6dc5';
const PUBLISH_APPROVED_POSTS_URL = 'https://ops.synqbrand.com/webhook/eb85bb8a-a1c4-4f0e-a50f-fc0c2afd64d0';
const GET_MANUAL_POST_BY_ID_URL = 'https://ops.synqbrand.com/webhook/e1b260ea-2f4f-4620-8098-c5e9d369258b/e1b260ea-2f4f-4620-8098-c5e9d369258b/';
const CHANGE_PASSWORD_URL = 'https://ops.synqbrand.com/webhook/auth/change-password';
const DODO_CUSTOMER_PORTAL_URL = 'https://ops.synqbrand.com/webhook/billing/customer-portal';
const currentPlanDisplay = document.getElementById('current-plan-display');
const manageBillingBtn = document.getElementById('manage-billing-btn');
const billingStatus = document.getElementById('billing-status');


// FAZ 2 - URL'LER
const GET_BUSINESS_PROFILE_URL = 'https://ops.synqbrand.com/webhook/0dff236e-f2c4-40db-ad88-0fc59f3f779d';
const UPDATE_PROFILE_WORKFLOW_URL = 'https://ops.synqbrand.com/webhook/1f7ae02d-59b4-4eaf-95b8-712c1e47bfbe';

// LATE ENTEGRASYON URL'LERİ (Workflow A, B ve C'nin Adresleri)
const LATE_GET_CONNECT_URL = 'https://ops.synqbrand.com/webhook/late-get-connect-url'; // Workflow A (Gidiş)
const LATE_SAVE_DATA_URL = 'https://ops.synqbrand.com/webhook/late-save-connection-data'; // Workflow B (Geliş - Manuel Sync)
const LATE_GET_STATUS_URL = 'https://ops.synqbrand.com/webhook/late-get-status'; // Workflow Durum Kontrolü (UI Durum Yenileme için tutuluyor)
const LATE_POLLING_URL = 'https://ops.synqbrand.com/webhook/late-check-accounts'; // Workflow C (Polling - BAŞARI KONTROLÜ İÇİN KULLANILACAK)


// Polling State (Yeni değişkenler)
let latePopupRef = null;
let latePollingInterval = null;


let state = { 
    loadingIntervalId: null, 
    pendingPosts: [], 
    modalDecisions: [], 
    selectedPosts: [],
    businessId: null, // NocoDB Business Profile ID'si (Girişten sonra ayarlanacak)
    userPackage: null, // Kullanıcının paket ID'si (planId)
    lateProfileId: null, // Late'in verdiği Profil ID'si (Status Çekmeden sonra ayarlanacak)
    latePlatformIds: {} // Business Profile'da kaydedilmiş platform hesapları
};

// Element variables (Aynı kalıyor)
const loginSection = document.getElementById('login-section'); const customerPanel = document.getElementById('customer-panel'); const postFormSection = document.getElementById('post-form-section'); const loginForm = document.getElementById('login-form'); const loginBtn = document.getElementById('login-btn'); const statusDiv = document.getElementById('status'); const welcomeMessage = document.getElementById('welcome-message'); const showFormBtn = document.getElementById('show-form-btn'); const postForm = document.getElementById('post-form'); const submitPostBtn = document.getElementById('submit-post-btn'); const postStatusDiv = document.getElementById('post-status'); const backToPanelBtn = document.getElementById('back-to-panel-btn'); const logoutBtn = document.getElementById('logout-btn'); const approvalPortalSection = document.getElementById('approval-portal-section'); const showApprovalPortalBtn = document.getElementById('show-approval-portal-btn'); const backToPanelFromApprovalBtn = document.getElementById('back-to-panel-from-approval-btn'); const approvalGalleryContainer = document.getElementById('approval-gallery-container'); const approvalModal = document.getElementById('approval-modal'); const modalTitle = document.getElementById('modal-title'); const modalCloseBtn = document.getElementById('modal-close-btn'); const modalVisual = document.getElementById('modal-visual'); const modalPlatforms = document.getElementById('modal-platforms');
const modalSaveBtn = document.getElementById('modal-save-btn'); const modalCancelBtn = document.getElementById('modal-cancel-btn'); const modalStatus = document.getElementById('modal-status');
const publishApprovedBtn = document.getElementById('publish-approved-btn'); const publishStatus = document.getElementById('publish-status');
const bulkActionsContainer = document.getElementById('bulk-actions-container'); const bulkSelectAll = document.getElementById('bulk-select-all'); const bulkApproveBtn = document.getElementById('bulk-approve-btn');

const onboardingSection = document.getElementById('onboarding-section');
const pendingActivationSection = document.getElementById('pending-activation-section');
const formContainer = document.getElementById('form-container');
const onboardingLogoutBtn = document.getElementById('onboarding-logout-btn');
const pendingLogoutBtn = document.getElementById('pending-logout-btn');
const showConnectPageBtn = document.getElementById('show-connect-page-btn'); 
const connectPageSection = document.getElementById('connect-page-section'); 
const changePasswordSection = document.getElementById('change-password-section');
const backToPanelFromConnectBtn = document.getElementById('back-to-panel-from-connect-btn');
const platformButtonsContainer = document.getElementById('platform-buttons-container');
const adPlatformsSection = document.getElementById('ad-platforms-section');
const metaAdFormSection = document.getElementById('meta-ad-form-section');
const metaAdForm = document.getElementById('meta-ad-form');
const metaAdStatus = document.getElementById('meta-ad-status');
const metaAdSubmitButton = document.getElementById('submit-meta-ad-btn');
const adDestinationType = document.getElementById('ad-destination-type');
const adDestinationValueGroup = document.getElementById('ad-destination-value-group');
const adDestinationValue = document.getElementById('ad-destination-value');
const adBudgetMode = document.getElementById('ad-budget-mode');
const adBudgetFields = document.getElementById('ad-budget-fields');
//const syncLateDataBtn = document.getElementById('sync-late-data-btn');


const ICON_APPROVE = `<svg class="btn-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
const ICON_REJECT = `<svg class="btn-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;

const getAuthHeaders = () => { const token = localStorage.getItem('jwtToken'); if (!token) return null; return { 'Authorization': `Bearer ${token}` }; };
const setStatus = (element, message, type = 'info') => { if(element) { element.className = type; element.innerHTML = message; }};
const handleLogout = () => { localStorage.removeItem('jwtToken'); localStorage.removeItem('username'); location.reload(); };

const parseJwt = (token) => {
    try {
        return JSON.parse(atob(token.split('.')[1]));
    } catch (e) {
        console.error("Invalid JWT token:", e);
        return null;
    }
};

//Son
// --- WORDPRESS SYNQBRAND BAĞLANTISI ---

const getWordPressConnectParams = () => {
    const params = new URLSearchParams(window.location.search);

    if (params.get('wordpress_connect') !== '1') {
        return null;
    }

    const siteUrl = params.get('site_url');
    const returnUrl = params.get('return_url');
    const state = params.get('state');

    if (!siteUrl || !returnUrl || !state) {
        return {
            error: 'WordPress connection parameters are missing.'
        };
    }

    return {
        siteUrl,
        returnUrl,
        state
    };
};

const completeWordPressConnection = async () => {
    const connectionRequest = getWordPressConnectParams();

    if (!connectionRequest) {
        return false;
    }

    if (connectionRequest.error) {
        throw new Error(connectionRequest.error);
    }

    const authHeaders = getAuthHeaders();

    if (!authHeaders) {
        throw new Error('Please sign in to connect your WordPress site.');
    }

    setStatus(
        statusDiv,
        'Connecting your WordPress site to SynqBrand...',
        'info'
    );

    const response = await fetch(WORDPRESS_CONNECT_AUTHORIZE_URL, {
        method: 'POST',
        headers: {
            ...authHeaders,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            siteUrl: connectionRequest.siteUrl,
            returnUrl: connectionRequest.returnUrl,
            state: connectionRequest.state
        })
    });

    if (!response.ok) {
        let message = 'WordPress connection could not be completed.';

        try {
            const errorData = await response.json();
            message = errorData.message || message;
        } catch (error) {
            // JSON olmayan hata cevabında genel mesaj kullanılır.
        }

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem('jwtToken');
            localStorage.removeItem('username');
        }

        throw new Error(message);
    }

    const data = await response.json();

    if (
        !data.connectionToken ||
        !data.returnUrl ||
        !data.state
    ) {
        throw new Error('Invalid connection response received from SynqBrand.');
    }

    if (data.state !== connectionRequest.state) {
        throw new Error('WordPress connection security check failed.');
    }

    const wordpressReturnUrl = new URL(data.returnUrl);

    const fragment = new URLSearchParams({
        synqbrand_token: data.connectionToken,
        synqbrand_state: data.state
    });

    wordpressReturnUrl.hash = fragment.toString();

    window.location.replace(wordpressReturnUrl.toString());

    return true;
};

// --- YENİ EKLENEN: SPECIAL INSTRUCTIONS BİRLEŞTİRİCİ ---
const getCombinedSpecialInstructions = () => {
    const instructions = [];
    
    // 1. Dropdown verisini al (Emoji Usage)
    const emojiSelect = document.querySelector('select[name="ai-behavior-emoji"]');
    if (emojiSelect) instructions.push(emojiSelect.value);

    // 2. Checkbox verilerini al
    const checkboxes = document.querySelectorAll('input[name="ai-behavior"]:checked');
    checkboxes.forEach(cb => instructions.push(cb.value));

    if (instructions.length === 0) return "";
    return "Instruction: " + instructions.join(" ");
};

const loadAndInjectForm = async () => {
if (formContainer.innerHTML.trim() !== "") return true;
try {
const response = await fetch('onboarding-form.html', { cache: 'no-store' });
if (!response.ok) throw new Error('Could not load the form.');
const formHtml = await response.text();
formContainer.innerHTML = formHtml;
const onboardingForm = formContainer.querySelector('#onboarding-form');
if (onboardingForm) {
onboardingForm.addEventListener('submit', handleOnboardingSubmit);
}
return true;
} catch (error) {
formContainer.innerHTML = '<p class="error">Error loading the onboarding form.</p>';
console.error(error);
return false;
}
};

const routeUserByRole = async (role, username) => {
    const token = localStorage.getItem('jwtToken');
    const decodedToken = parseJwt(token);

    // Mevcut paket bilgisini state'e alalım (zaten alıyorduk muhtemelen)
    state.userPackage = decodedToken.planId;

    // --- EKLEYECEĞİMİZ KISIM BURASI ---
    // Display current plan in header
    const planDisplay = document.getElementById('current-plan-display');
    if (planDisplay && state.userPackage) {
        const formattedPlan = state.userPackage.replaceAll('_', ' ').toUpperCase();
        planDisplay.textContent = `Current Plan: ${formattedPlan}`;
    }
    // ----------------------------------

    
    // JWT içinden planId'yi al ve state'e kaydet
    state.userPackage = (decodedToken && decodedToken.planId) ? decodedToken.planId : 'publish_start';

    // Tüm sectionları gizle (Reset)
    loginSection.style.display = 'none';
    customerPanel.style.display = 'none';
    onboardingSection.style.display = 'none';
    pendingActivationSection.style.display = 'none';
    postFormSection.style.display = 'none';
    approvalPortalSection.style.display = 'none';
    connectPageSection.style.display = 'none';
    adPlatformsSection.style.display = 'none';
    metaAdFormSection.style.display = 'none';

    if (role === 'published') {
        if (decodedToken && decodedToken.userId) { 
            state.businessId = decodedToken.userId; 
        }

        welcomeMessage.textContent = `Welcome, ${username}! 🚀`;
        customerPanel.style.display = 'block';
        state.lateProfileId = null;
        state.latePlatformIds = {};
        await renderConnectionStatus();
        
        // --- BAĞLANTI KONTROLÜ VE HOŞ GELDİN UYARISI ---
        try {
            const statusData = await getLateStatusSnapshot();
            const data = Array.isArray(statusData) ? statusData[0] : statusData;
            
            // Polling proxy Zernio'nun accounts dizisini döndürüyor.
            if (!Array.isArray(data?.accounts)) throw new Error('Invalid accounts snapshot.');
            const hasConnections = data.accounts.length > 0;
            
            // Varsa eski uyarıyı temizle
            const oldNotice = document.querySelector('.onboarding-notice');
            if (oldNotice) oldNotice.remove();

            if (!hasConnections) {
                const notice = document.createElement('div');
                notice.className = 'onboarding-notice';
                notice.innerHTML = `
                    <span><strong>First Step:</strong> Your panel is ready! To start generating AI content, please connect your social media accounts using the <strong>"Social Media Connections"</strong> button below.</span>
                `;
                
                const panelContainer = customerPanel.querySelector('.panel-container');
                if (panelContainer) {
                    panelContainer.prepend(notice);
                } else {
                    customerPanel.appendChild(notice);
                }
            }
        } catch (e) { 
            console.error("Notice check error:", e); 
        }
        // ----------------------------------------------

        // Durumları ve sağlık kontrolünü çalıştır
        runSystemHealthCheck();
        
        fetchAndRenderPlatforms();

    } else if (role === 'new') {
        const isLoaded = await loadAndInjectForm();
        onboardingSection.style.display = 'block';
        if (isLoaded) {
            applyPackagePolicy(state.userPackage);
        }
           
    } else if (role === 'activation') {
        pendingActivationSection.style.display = 'block';

    } else if (role === 'admin') {
        loginSection.style.display = 'block';
        setStatus(statusDiv, 'Admin panel is not accessible from this interface.', 'error');
        handleLogout();
    } else {
        loginSection.style.display = 'block';
        setStatus(statusDiv, 'An error occurred with your user role.', 'error');
        handleLogout();
    }
};

const showApprovalPortal = () => { customerPanel.style.display = 'none'; approvalPortalSection.style.display = 'block'; publishApprovedBtn.disabled = true; publishStatus.innerHTML = ''; loadAndRenderApprovalGallery(); };
const showCustomerPanel = () => { approvalPortalSection.style.display = 'none'; postFormSection.style.display = 'none'; connectPageSection.style.display = 'none'; adPlatformsSection.style.display = 'none'; metaAdFormSection.style.display = 'none'; customerPanel.style.display = 'block'; };


// YENİ: Health Check Fonksiyonu
const runSystemHealthCheck = async () => {
    const alertBar = document.getElementById('global-alert-bar');
    const token = localStorage.getItem('jwtToken');
    
    // lateProfileId'nin state içinde olduğundan emin olalım
    if (!/^[a-f0-9]{24}$/i.test(state.lateProfileId ?? '') || !alertBar || !token) return;

    try {
        const response = await fetch('https://ops.synqbrand.com/webhook/late-system-health-check', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ lateProfileId: state.lateProfileId })
        });

        if (!response.ok) throw new Error('Health check request failed');
        
        const data = await response.json();

        const accounts = extractLateAccounts(data);
        const failedPlatforms = [...new Set(accounts.map(acc => acc.platform))]
            .filter(platform => getPlatformConnectionState(accounts, platform, state.latePlatformIds?.[platform]) === 'reconnect');
        if (failedPlatforms.length > 0) {
            const platformNames = failedPlatforms.map(platform => platform.toUpperCase()).join(', ');
            // Linke tıklandığında sadece sayfayı açan fonksiyonu tetikler
alertBar.innerHTML = `⚠️ <strong>Action Required:</strong> Your connection to <strong>${platformNames}</strong> needs to be renewed. 
                      Please use the <strong>Social Media Connections</strong> button below to reconnect.`;
            
            alertBar.style.display = 'block';
        } else {
            alertBar.style.display = 'none'; // Sorun yoksa gizle
        }
    } catch (error) {
        console.error("Health Check Error:", error);
    }
};


// YENİ SAYFA GEÇİŞ FONKSİYONLARI
const showConnectPage = () => {
    customerPanel.style.display = 'none';
    postFormSection.style.display = 'none';
    approvalPortalSection.style.display = 'none';
    connectPageSection.style.display = 'block';
    renderConnectionStatus(); // YENİ: Durum Kontrolü Çağrısı
};

// 1. Header'da paketi gösteren fonksiyon
const updatePlanDisplay = () => {
    if (currentPlanDisplay && state.userPackage) {
        // 'publish_start' -> 'PUBLISH START' gibi formatla
        const formattedPlan = state.userPackage.replaceAll('_', ' ').toUpperCase();
        currentPlanDisplay.textContent = `Current Plan: ${formattedPlan}`;
    }
};

const openDodoCustomerPortal = async () => {
    const authHeaders = getAuthHeaders();
    if (!authHeaders) {
        handleLogout();
        return;
    }

    manageBillingBtn.disabled = true;
    manageBillingBtn.textContent = 'Opening secure portal...';
    setStatus(billingStatus, 'Preparing your secure billing portal...', 'info');

    try {
        const response = await fetch(DODO_CUSTOMER_PORTAL_URL, {
            method: 'POST',
            headers: authHeaders
        });

        if (response.status === 401 || response.status === 403) {
            handleLogout();
            return;
        }

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(data.message || 'The billing portal could not be opened.');
        }

        const portalLink = data.link || data.portal_url || data.portalUrl;
        if (!portalLink) {
            throw new Error('The server did not return a billing portal link.');
        }

        window.location.assign(portalLink);
    } catch (error) {
        console.error('Dodo customer portal error:', error);
        setStatus(billingStatus, error.message || 'An error occurred. Please try again later.', 'error');
        manageBillingBtn.disabled = false;
        manageBillingBtn.textContent = 'Manage Plan & Billing';
    }
};

const hideConnectPage = () => {
    connectPageSection.style.display = 'none';
    customerPanel.style.display = 'block';
};

const showChangePasswordPage = () => {
    console.log("Şifre değiştirme sayfası açılıyor..."); // Console'da bunu görüyorsan JS çalışıyor demektir
    customerPanel.style.display = 'none';
    changePasswordSection.style.display = 'block';
};

const hideChangePasswordPage = () => {
    changePasswordSection.style.display = 'none';
    customerPanel.style.display = 'block';
};

// ... [ GALERİ VE POST İŞLEMLERİ AYNI KALIYOR ] ... 
const loadAndRenderApprovalGallery = async () => { approvalGalleryContainer.innerHTML = `<p class="loading-text">Loading content...</p>`; bulkActionsContainer.style.display = 'none'; const headers = getAuthHeaders(); if (!headers) { handleLogout(); return; } try { const response = await fetch(GET_PENDING_POSTS_URL, { headers }); if (!response.ok) throw new Error(`Server responded with status: ${response.status}`); const data = await response.json(); renderGallery(data.posts); } catch (error) { console.error('Failed to load pending posts:', error); approvalGalleryContainer.innerHTML = `<p class="error loading-text">${error.message}</p>`; } };
const renderGallery = (posts) => { approvalGalleryContainer.innerHTML = ''; const currentDecidedIds = state.pendingPosts.filter(p => p.isDecided).map(p => p.postId); posts.forEach(p => { if (currentDecidedIds.includes(p.postId)) { p.isDecided = true; } }); state.pendingPosts = posts; state.selectedPosts = []; if (!posts || posts.length === 0) { approvalGalleryContainer.innerHTML = `<p class="empty-text">There is no content awaiting your approval. Great job!</p>`; publishApprovedBtn.style.display = 'none'; bulkActionsContainer.style.display = 'none'; return; } const actionablePosts = posts.filter(post => !post.isDecided); if (actionablePosts.length > 0) { bulkActionsContainer.style.display = 'block'; updateBulkActionsState(); } else { bulkActionsContainer.style.display = 'none'; } publishApprovedBtn.style.display = 'block'; posts.forEach(post => { const item = document.createElement('div'); item.className = 'post-list-item'; item.dataset.postId = post.postId; if (post.isDecided) { item.classList.add('is-decided'); } let badge = ''; if (post.isDecided) { if (post.platformDetails.some(p => p.status === 'Approved')) { badge = `<div class="post-list-item-status-badge">Ready for Publish</div>`; } else if (post.platformDetails.every(p => p.status === 'Canceled')) { badge = `<div class="post-list-item-status-badge cancelled">Cancelled</div>`; } } item.innerHTML = ` ${!post.isDecided ? `<div class="checkbox-wrapper"> <input type="checkbox" id="select-post-${post.postId}" data-post-id="${post.postId}" class="bulk-select-checkbox"> <label for="select-post-${post.postId}" class="checkbox-label"><span class="checkbox-custom"></span></label> </div>` : '<div style="width: 34px;"></div>'} <div class="post-list-item-main"> <img src="${post.mainVisualUrl}" alt="Visual for ${post.ideaText.substring(0, 30)}" class="post-list-item-visual"> <div class="post-list-item-content"> ${badge} <p class="post-list-item-label">POST TOPIC:</p> <h4 class="post-list-item-title">${post.ideaText}</h4> </div> </div> `; item.addEventListener('click', (e) => { if (e.target.closest('.checkbox-wrapper')) return; openApprovalModal(post.postId); }); approvalGalleryContainer.appendChild(item); }); approvalGalleryContainer.querySelectorAll('.bulk-select-checkbox').forEach(cb => { cb.addEventListener('change', (e) => { const postId = parseInt(e.target.dataset.postId); if (e.target.checked) { if (!state.selectedPosts.includes(postId)) state.selectedPosts.push(postId); } else { state.selectedPosts = state.selectedPosts.filter(id => id !== postId); } updateBulkActionsState(); }); }); };
const updateBulkActionsState = () => { const actionableCheckboxes = approvalGalleryContainer.querySelectorAll('.bulk-select-checkbox'); if (state.selectedPosts.length > 0) { bulkApproveBtn.disabled = false; bulkApproveBtn.textContent = `Approve Selected (${state.selectedPosts.length})`; } else { bulkApproveBtn.disabled = true; bulkApproveBtn.textContent = 'Approve Selected'; } bulkSelectAll.checked = actionableCheckboxes.length > 0 && state.selectedPosts.length === actionableCheckboxes.length; };
const handleBulkApprove = async () => { const decisions = []; const actionablePostIds = state.pendingPosts.filter(p => !p.isDecided).map(p => p.postId); actionablePostIds.forEach(postId => { const post = state.pendingPosts.find(p => p.postId === postId); if (state.selectedPosts.includes(postId)) { if (post && post.platformDetails) { post.platformDetails.forEach(platform => { decisions.push({ postId: postId, platform: platform.platform, decision: 'approved' }); }); } } else { if (post && post.platformDetails) { post.platformDetails.forEach(platform => { decisions.push({ postId: postId, platform: platform.platform, decision: 'cancelled' }); }); } } }); if (decisions.length === 0) return; bulkApproveBtn.disabled = true; bulkApproveBtn.textContent = 'Processing Decisions...'; const headers = getAuthHeaders(); if (!headers) { handleLogout(); return; } try { const response = await fetch(PROCESS_APPROVAL_URL, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ decisions }) }); if (!response.ok) { const errorData = await response.json(); throw new Error(errorData.message || 'Failed to save changes.'); } actionablePostIds.forEach(postId => { const postInState = state.pendingPosts.find(p => p.postId === postId); if (postInState) { postInState.isDecided = true; const wasApproved = state.selectedPosts.includes(postId); postInState.platformDetails.forEach(platform => { platform.status = wasApproved ? 'Approved' : 'Canceled'; }); } }); renderGallery(state.pendingPosts); publishApprovedBtn.disabled = false; } catch (error) { console.error('Bulk action error:', error); setStatus(publishStatus, `Error: ${error.message}`, 'error'); bulkApproveBtn.disabled = false; updateBulkActionsState(); } };
const handleSaveChanges = async () => { const currentPostId = state.modalDecisions.length > 0 ? state.modalDecisions[0].postId : null; if (state.modalDecisions.length === 0) { closeApprovalModal(); return; } modalStatus.textContent = 'Saving...'; modalStatus.className = 'modal-status-text'; modalSaveBtn.disabled = true; modalCancelBtn.disabled = true; const headers = getAuthHeaders(); if (!headers) { handleLogout(); return; } try { const response = await fetch(PROCESS_APPROVAL_URL, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ decisions: state.modalDecisions }) }); if (!response.ok) { const errorData = await response.json(); throw new Error(errorData.message || 'Failed to save changes.'); } modalStatus.textContent = 'Saved!'; modalStatus.className = 'modal-status-text success'; setTimeout(() => { closeApprovalModal(); if (currentPostId) { const postInState = state.pendingPosts.find(p => p.postId === currentPostId); if (postInState) { postInState.isDecided = true; state.modalDecisions.forEach(decision => { const platformDetail = postInState.platformDetails.find(p => p.platform === decision.platform); if(platformDetail) { platformDetail.status = decision.decision === 'approved' ? 'Approved' : 'Canceled'; } }); } renderGallery(state.pendingPosts); } else { loadAndRenderApprovalGallery(); } publishApprovedBtn.disabled = false; }, 1000); } catch (error) { console.error('Save changes error:', error); modalStatus.textContent = `Error: ${error.message}`; modalStatus.className = 'modal-status-text error'; modalSaveBtn.disabled = false; modalCancelBtn.disabled = false; } };
const checkAllDecisionsMade = (postId) => { const post = state.pendingPosts.find(p => p.postId === postId); if (!post) return; const totalPlatforms = post.platformDetails.length; const decidedPlatformsCount = state.modalDecisions.filter(d => d.postId === postId).length; if (totalPlatforms === decidedPlatformsCount) { modalSaveBtn.disabled = false; modalStatus.textContent = 'All decisions are made. Ready to save.'; modalStatus.className = 'modal-status-text success'; } else { modalSaveBtn.disabled = true; const remaining = totalPlatforms - decidedPlatformsCount; modalStatus.textContent = `${remaining} platform(s) still require a decision.`; modalStatus.className = 'modal-status-text'; } };
const openApprovalModal = (postId) => { const post = state.pendingPosts.find(p => p.postId === postId); if (!post) { console.error("Post not found!"); return; } state.modalDecisions = []; modalSaveBtn.disabled = true; modalCancelBtn.disabled = false; modalTitle.textContent = post.ideaText; modalVisual.src = post.mainVisualUrl; modalPlatforms.innerHTML = ''; post.platformDetails.forEach((platform, index) => { const item = document.createElement('div'); item.className = 'accordion-item'; if (index === 0) item.classList.add('active'); const isApproved = platform.status === 'Approved'; const isRejected = platform.status === 'Canceled'; const isDecided = isApproved || isRejected; item.innerHTML = `<div class="accordion-header"><span>${platform.platform.charAt(0).toUpperCase() + platform.platform.slice(1)}</span></div><div class="accordion-content"><div class="content-section"><h5>Caption</h5><div class="content-text">${platform.caption}</div></div>${platform.hashtags ? `<div class="content-section"><h5>Hashtags</h5><div class="content-hashtags">${platform.hashtags}</div></div>` : ''}<div class="approval-buttons"><button class="btn-decision btn-reject ${isRejected ? 'rejected' : ''}" data-post-id="${postId}" data-platform="${platform.platform}" data-decision="canceled" ${isDecided ? '' : ''}>${ICON_REJECT} Reject</button><button class="btn-decision btn-approve ${isApproved ? 'approved' : ''}" data-post-id="${postId}" data-platform="${platform.platform}" data-decision="approved" ${isDecided ? '' : ''}>${ICON_APPROVE} Approve</button></div></div>`; modalPlatforms.appendChild(item); if (isDecided) { state.modalDecisions.push({ postId: postId, platform: platform.platform, decision: platform.status === 'Approved' ? 'approved' : 'canceled' }); } }); checkAllDecisionsMade(postId); modalPlatforms.querySelectorAll('.accordion-header').forEach(header => { header.addEventListener('click', () => { const activeItem = modalPlatforms.querySelector('.accordion-item.active'); const clickedItem = header.parentElement; if (activeItem && activeItem !== clickedItem) activeItem.classList.remove('active'); clickedItem.classList.toggle('active'); }); }); modalPlatforms.querySelectorAll('.btn-decision').forEach(button => { button.addEventListener('click', (e) => { const targetButton = e.currentTarget; const { postId, platform, decision } = targetButton.dataset; const parent = targetButton.parentElement; parent.querySelectorAll('.btn-decision').forEach(btn => btn.classList.remove('approved', 'rejected')); targetButton.classList.add(decision === 'approved' ? 'approved' : 'rejected'); const decisionData = { postId: parseInt(postId), platform, decision }; state.modalDecisions = state.modalDecisions.filter(d => !(d.postId === parseInt(postId) && d.platform === platform)); state.modalDecisions.push(decisionData); checkAllDecisionsMade(parseInt(postId)); }); }); approvalModal.classList.add('active'); };
const closeApprovalModal = () => { approvalModal.classList.remove('active'); };
const handlePublishApproved = async () => { publishStatus.innerHTML = `<div class="status-loading"><div class="spinner"></div><p>Publishing process initiated... This may take a moment.</p></div>`; publishApprovedBtn.disabled = true; const headers = getAuthHeaders(); if (!headers) { handleLogout(); return; } try { const response = await fetch(PUBLISH_APPROVED_POSTS_URL, { method: 'POST', headers: headers }); const resultText = await response.text(); if (!response.ok) { try { const errorJson = JSON.parse(resultText); throw new Error(errorJson.message || 'An unknown error occurred.'); } catch(e) { throw new Error(resultText || `Request failed with status ${response.status}`); } } const result = JSON.parse(resultText); setStatus(publishStatus, result.message || 'Success!', 'success'); setTimeout(() => { publishStatus.innerHTML = ''; loadAndRenderApprovalGallery(); }, 4000); } catch (error) { console.error('Publishing error:', error); setStatus(publishStatus, error.message, 'error'); publishApprovedBtn.disabled = false; } };

const uppy = new Uppy({ debug:false, autoProceed:false, restrictions:{ maxFileSize:280*1024*1024, allowedFileTypes:['image/*','video/*'], minNumberOfFiles:1 } }); uppy.use(Dashboard, { inline:true, target:'#uppy-drag-drop-area', proudlyDisplayPoweredByUppy:false, theme:'light', height:300, hideUploadButton:true, allowMultipleUploadBatches:false }); uppy.use(AwsS3, { getUploadParameters: async (file) => { const response = await fetch(PRESIGNER_API_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({fileName:file.name, contentType:file.type}) }); const presignData = await response.json(); return { method:'PUT', url:presignData.uploadUrl, fields:{}, headers:{'Content-Type':file.type} }; } });

//Change Password
const handleChangePassword = async (event) => {
    event.preventDefault();

    const currentPassword =
        document.getElementById('current-password').value;
    const newPassword =
        document.getElementById('new-password').value;
    const confirmPassword =
        document.getElementById('confirm-password').value;
    const pwStatus =
        document.getElementById('pw-status');

    if (newPassword !== confirmPassword) {
        setStatus(
            pwStatus,
            "New passwords do not match!",
            "error"
        );
        return;
    }

    setStatus(
        pwStatus,
        "Updating password...",
        "info"
    );

    try {
        const response = await fetch(CHANGE_PASSWORD_URL, {
            method: 'POST',
            headers: {
                ...getAuthHeaders(),
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                currentPassword,
                newPassword,
                businessId: state.businessId
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(
                errorData.message || 'Update failed.'
            );
        }

        setStatus(
            pwStatus,
            "Password updated successfully!",
            "success"
        );

        setTimeout(() => {
            hideChangePasswordPage();

            document
                .getElementById('change-password-form')
                .reset();

            pwStatus.innerHTML = '';
        }, 2000);

    } catch (error) {
        setStatus(
            pwStatus,
            error.message,
            "error"
        );
    }
};


const handleLogin = async (event) => {
    event.preventDefault();
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    setStatus(statusDiv, "Logging in...", 'info');
    loginBtn.disabled = true;
    try {
        const response = await fetch(LOGIN_WORKFLOW_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || `Login failed with status: ${response.status}`);
        }
        const data = await response.json();
        const token = data.token;
        localStorage.setItem('jwtToken', token);
        const decodedToken = parseJwt(token);
        if (decodedToken && decodedToken.role) {
    localStorage.setItem(
        'username',
        decodedToken.username
    );

    setStatus(statusDiv, "", "success");

    if (getWordPressConnectParams()) {
        await completeWordPressConnection();
        return;
    }

    await routeUserByRole(
        decodedToken.role,
        decodedToken.username
    );
} else {
    throw new Error(
        'Invalid token received from server.'
    );
}
    } catch (error) {
        setStatus(statusDiv, error.message, "error");
    } finally {
        loginBtn.disabled = false;
    }
};

const handleOnboardingSubmit = async (event) => {
    event.preventDefault();
    const onboardingForm = event.target;
    const onboardingStatus = onboardingForm.querySelector('#onboarding-status');
    const submitBtn = onboardingForm.querySelector('#submit-onboarding-btn');
    setStatus(onboardingStatus, 'Submitting your information...', 'info');
    submitBtn.disabled = true;
    const authHeaders = getAuthHeaders();
    if (!authHeaders) { handleLogout(); return; }
    try {
        const formData = new FormData(onboardingForm);
        const jsonData = {};
        for (const [key, value] of formData.entries()) {
            if (key !== 'PlatformFocus' && key !== 'ai-behavior' && key !== 'Master_Image_Style_Guidelines') {
                jsonData[key] = value;
            }
        }
        const selectedImgStyle = onboardingForm.querySelector('input[name="Master_Image_Style_Guidelines"]:checked');
        jsonData.Master_Image_Style_Guidelines = selectedImgStyle ? selectedImgStyle.value : "";
        const platformFocusCheckboxes = onboardingForm.querySelectorAll('input[name="PlatformFocus"]:checked');
        const platformFocusValues = Array.from(platformFocusCheckboxes).map(cb => cb.value);
        jsonData.PlatformFocus = platformFocusValues;
        jsonData.PlatformUsernamesForEmail = "Connected via Late API";
        jsonData.SpecialInstructions = getCombinedSpecialInstructions();
        const response = await fetch(ONBOARDING_WORKFLOW_URL, {
            method: 'POST',
            headers: { ...authHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify(jsonData),
        });
        if (!response.ok) {
            let errorData;
            try { errorData = await response.json(); } catch (e) { throw new Error(`Submission failed with status: ${response.status}`); }
            throw new Error(errorData.message || 'Submission failed due to a server error.');
        }
        onboardingSection.style.display = 'none';
        pendingActivationSection.style.display = 'block';
    } catch (error) {
        setStatus(onboardingStatus, `Error: ${error.message}`, 'error');
        submitBtn.disabled = false;
    }
};

const handlePostSubmit = async (event) => {
    event.preventDefault();
    const authHeaders = getAuthHeaders();
    if (!authHeaders) { handleLogout(); return; }
    const files = uppy.getFiles();
    if (files.length === 0) {
        postStatusDiv.innerHTML = `<div class="status-block status-error"><h4>SUBMISSION FAILED!</h4><p>Please select at least one media file.</p></div>`;
        return;
    }
    const selectedPlatforms = Array.from(document.querySelectorAll('input[name="platforms"]:checked')).map(cb => cb.value);
    if (selectedPlatforms.length === 0) {
        postStatusDiv.innerHTML = `<div class="status-block status-error"><h4>SUBMISSION FAILED!</h4><p>Please select at least one platform to post to.</p></div>`;
        return;
    }
    const messages = ["Processing...", "Uploading media files...", "AI is generating content...", "Finalizing..."];
    let messageIndex = 0;
    postStatusDiv.innerHTML = `<div class="status-block status-success"><h4>Processing... Please wait a moment.</h4><p>${messages[messageIndex]}</p></div>`;
    if (state.loadingIntervalId) clearInterval(state.loadingIntervalId);
    state.loadingIntervalId = setInterval(() => {
        messageIndex = (messageIndex + 1) % messages.length;
        postStatusDiv.innerHTML = `<div class="status-block status-success"><h4>Processing... Please wait a moment.</h4><p>${messages[messageIndex]}</p></div>`;
    }, 4000);
    submitPostBtn.disabled = true;
    backToPanelBtn.disabled = true;
    try {
        const result = await uppy.upload();
        if (result.failed.length > 0) throw new Error(`Failed to upload: ${result.failed.map(f => f.name).join(', ')}`);
        const sortedFiles = uppy.getFiles();
        const sortedFileKeys = sortedFiles.map(file => {
            const successfulUpload = result.successful.find(s => s.id === file.id);
            return successfulUpload ? new URL(successfulUpload.uploadURL).pathname.substring(1) : null;
        }).filter(key => key !== null);
        const sortedFileUrls = sortedFileKeys.map(key => `${R2_PUBLIC_BASE_URL}/${key}`);
        const postData = {
            postTitle: document.getElementById('postTitle').value,
            postContent: document.getElementById('postContent').value,
            destinationLink: document.getElementById('destinationLink').value,
            fileKeys: sortedFileKeys,
            fileUrls: sortedFileUrls,
            submissionID: crypto.randomUUID(),
            selectedPlatforms: selectedPlatforms
        };
        const response = await fetch(MAIN_POST_WORKFLOW_URL, {
            method: 'POST',
            headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
            body: JSON.stringify(postData)
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Server returned an error: ${response.status} - ${errorText}`);
        }
        const responseData = await response.json();
        
        // KRİTİK DÜZELTME: n8n'den gelen array sarmalını kırıyoruz
        const newPostId = Array.isArray(responseData) ? responseData[0].Id : responseData.Id;
        
        if (state.loadingIntervalId) clearInterval(state.loadingIntervalId);
        
        if (newPostId) {
            displayReviewInterface(newPostId);
        } else {
            throw new Error("ID not received from n8n.");
        }
    } catch (error) {
        if (state.loadingIntervalId) clearInterval(state.loadingIntervalId);
        postStatusDiv.innerHTML = `<div class="status-block status-error"><h4>SUBMISSION FAILED!</h4><p>${error.message}</p></div>`;
        submitPostBtn.disabled = false;
        backToPanelBtn.disabled = false;
    }
};

const handleApproveAndPublish = async (postId) => {
    const approveBtn = document.getElementById('approve-and-publish-btn');
    const discardBtn = document.getElementById('discard-and-restart-btn');
    const reviewContainer = document.getElementById('manual-post-review-container');
    if (!approveBtn || !reviewContainer) return;
    approveBtn.disabled = true;
    if(discardBtn) discardBtn.disabled = true;
    approveBtn.innerHTML = '<div class="spinner-tiny"></div>Approving & Publishing...';
    const authHeaders = getAuthHeaders();
    if (!authHeaders) { handleLogout(); return; }
    try {
        const response = await fetch(APPROVE_MANUAL_POST_URL, {
            method: 'POST',
            headers: { ...authHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ postId: postId })
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || `Approval failed with status: ${response.status}`);
        }
        // Older workflow versions return an empty body or a simple success response.
        const rawResult = await response.json().catch(() => ({}));
        const result = Array.isArray(rawResult) ? (rawResult[0] || {}) : (rawResult || {});
        if (result.status === 'partial' || result.status === 'failed') {
            const failed = Array.isArray(result.platformResults)
                ? result.platformResults.filter(p => p && p.status === 'failed').map(p => String(p.platform || '')).filter(p => ['Instagram', 'Facebook', 'Pinterest', 'Twitter', 'LinkedIn', 'GBP'].includes(p))
                : [];
            // Terminal outcome: do not offer a retry of the entire post.
            reviewContainer.innerHTML = '';
            const block = document.createElement('div');
            block.className = 'status-block status-error';
            const title = document.createElement('h4');
            title.textContent = result.status === 'partial' ? 'PARTIALLY PUBLISHED' : 'PUBLICATION FAILED';
            const msg = document.createElement('p');
            msg.textContent = failed.length ? 'Unsuccessful platforms: ' + failed.join(', ') + '. These platforms will not be retried automatically.' : 'The submission was processed, but some or all platforms could not be published. No automatic retry.';
            const back = document.createElement('button');
            back.type = 'button';
            back.textContent = 'Back to Panel';
            back.className = 'btn';
            back.addEventListener('click', () => { resetPostForm(); showCustomerPanel(); });
            block.append(title, msg, back);
            reviewContainer.appendChild(block);
            return;
        }
        reviewContainer.innerHTML = `
            <div class="status-block status-success">
                <h4>SUCCESS!</h4>
                <p>Post #${postId} has been approved and sent to publishing queue.</p>
                <p>Redirecting you to the main panel...</p>
            </div>`;
        setTimeout(() => { resetPostForm(); showCustomerPanel(); }, 2500);
    } catch (error) {
        console.error('Error approving post:', error);
        const errorHtml = `<div class="status-block status-error"><h4>APPROVAL FAILED!</h4><p>${error.message}</p></div>`;
        const footer = reviewContainer.querySelector('.review-footer-buttons');
        if (footer) {
            const existingError = reviewContainer.querySelector('.status-error');
            if (existingError) existingError.remove();
            footer.insertAdjacentHTML('beforebegin', errorHtml);
        }
        approveBtn.disabled = false;
        if(discardBtn) discardBtn.disabled = false;
        approveBtn.textContent = 'Looks Good, Publish It!';
    }
};

const displayReviewInterface = async (postId) => {
    postForm.style.display = 'none';
    postStatusDiv.innerHTML = `<p class="loading-text">Loading review interface for Post #${postId}...</p>`;
    const authHeaders = getAuthHeaders();
    try {
        if (!authHeaders) { handleLogout(); return; }
        const response = await fetch(`${GET_MANUAL_POST_BY_ID_URL}${postId}`, { method: 'GET', mode: 'cors', credentials: 'omit', headers: authHeaders });
        if (!response.ok) throw new Error(`Failed to fetch post details. Server returned ${response.status}`);
        
        const postData = await response.json();
        // NocoDB'den gelen JSON stringlerini objeye çeviriyoruz
        const platformDetailsArray = typeof postData.PlatformDetails === 'string' ? JSON.parse(postData.PlatformDetails) : postData.PlatformDetails;
        const postTitle = postData.PostIdeaTitle;
        const allMediaFilesArray = postData.AllMediaFiles ? (typeof postData.AllMediaFiles === 'string' ? JSON.parse(postData.AllMediaFiles) : postData.AllMediaFiles) : [];
        
        let thumbnailsHtml = '';
        if (allMediaFilesArray.length > 0) {
            thumbnailsHtml += '<h4 class="review-section-title">Uploaded Media</h4><div class="thumbnails-container">';
            allMediaFilesArray.forEach(mediaFile => {
                const isMainVisual = mediaFile.url === postData.MainVisualUrl;
                const isVideo = /\.(mp4|mov|avi|webm)$/i.test(mediaFile.fileName);
                thumbnailsHtml += `<div class="thumbnail-item ${isMainVisual ? 'is-main' : ''}" title="${mediaFile.fileName}">`;
                if (isVideo) {
                    thumbnailsHtml += `<div class="video-placeholder"><svg width="24" height="24"><use xlink:href="#video-icon"></use></svg></div>`;
                } else {
                    thumbnailsHtml += `<img src="${mediaFile.url}" alt="${mediaFile.fileName}">`;
                }
                thumbnailsHtml += `</div>`;
            });
            thumbnailsHtml += '</div>';
        }
        let platformsHtml = '';
        if (platformDetailsArray && platformDetailsArray.length > 0) {
            platformsHtml += '<h4 class="review-section-title">Generated Content</h4>';
            platformDetailsArray.forEach((platform, index) => {
                platformsHtml += `
                    <div class="accordion-item ${index === 0 ? 'active' : ''}">
                        <div class="accordion-header"><span>${platform.platform}</span></div>
                        <div class="accordion-content">
                            <div class="content-section">
                                <h5>Caption</h5>
                                <div class="content-text">${platform.caption.replace(/\\n/g, '<br>')}</div>
                            </div>
                            ${platform.hashtags ? `<div class="content-section"><h5>Hashtags</h5><div class="content-hashtags">${platform.hashtags}</div></div>` : ''}
                        </div>
                    </div>`;
            });
        }
        const reviewHtml = `
            <div id="manual-post-review-container">
                <h3 class="modal-title">${postTitle}</h3>
                ${thumbnailsHtml}
                <div class="modal-text-content" style="padding: 1.5rem 0 2rem 0;">
                    <div id="review-platforms">${platformsHtml}</div>
                </div>
                <div class="review-footer-buttons">
                    <button id="approve-and-publish-btn" class="btn-primary">Looks Good, Publish It!</button>
                    <button id="discard-and-restart-btn" class="btn-secondary">Make Changes & Re-generate</button>
                </div>
            </div>`;
        postStatusDiv.innerHTML = reviewHtml;
        setupReviewAccordionListeners();
        document.getElementById('approve-and-publish-btn').addEventListener('click', () => handleApproveAndPublish(postId));
        document.getElementById('discard-and-restart-btn').addEventListener('click', () => { resetPostForm(); });
    } catch (error) {
        console.error("Error displaying review interface:", error);
        postStatusDiv.innerHTML = `<div class="status-block status-error"><h4>Error</h4><p>${error.message}</p></div>`;
    }
};

const setupReviewAccordionListeners = () => {
    const container = document.getElementById('review-platforms');
    if (!container) return;
    container.querySelectorAll('.accordion-header').forEach(header => {
        header.addEventListener('click', () => {
            const activeItem = container.querySelector('.accordion-item.active');
            const clickedItem = header.parentElement;
            if (activeItem && activeItem !== clickedItem) activeItem.classList.remove('active');
            clickedItem.classList.toggle('active');
        });
    });
};

const resetPostForm = () => {
    if (state.loadingIntervalId) { clearInterval(state.loadingIntervalId); state.loadingIntervalId = null; }
    const reviewContainer = document.getElementById('manual-post-review-container');
    if (reviewContainer) reviewContainer.remove();
    postForm.style.display = 'block';
    postForm.reset();
    uppy.cancelAll();
    postStatusDiv.innerHTML = '';
    submitPostBtn.disabled = false;
    backToPanelBtn.disabled = false;
};

const fetchAndRenderPlatforms = async () => {
    const container = document.getElementById('platform-selection-container');
    const selectAllCheckbox = document.getElementById('select-all-platforms');
    container.innerHTML = '<p><em>Loading...</em></p>';
    const headers = getAuthHeaders();
    if (!headers) { handleLogout(); return; }
    try {
        const response = await fetch(GET_PLATFORMS_URL, { headers, cache: 'no-store' });
        const data = await response.json();
        let platforms = data.platforms || [];
        if (!platforms.length) {
            container.innerHTML = '<p class="error">No platforms configured.</p>';
            if (selectAllCheckbox) selectAllCheckbox.disabled = true; // Platform yoksa kapalı kalsın
            return;
        }
        
        container.innerHTML = '';
        platforms.forEach(platform => {
            const id = `platform-${platform}`;
            const wrapper = document.createElement('div');
            wrapper.className = 'checkbox-wrapper';
            wrapper.innerHTML = `<input type="checkbox" id="${id}" name="platforms" value="${platform}" checked><label for="${id}" class="checkbox-label"><span class="checkbox-custom"></span><span class="checkbox-label-text">${platform}</span></label>`;
            container.appendChild(wrapper);
        });

        // KİLİDİ AÇAN KRİTİK SATIR BURASI
        if (selectAllCheckbox) {
            selectAllCheckbox.disabled = false; 
        }

        setupSelectAllLogic();
    } catch (error) {
        container.innerHTML = `<p class="error">Failed to load platforms.</p>`;
    }
};

const setupSelectAllLogic = () => {
    const selectAllCheckbox = document.getElementById('select-all-platforms');
    if (!selectAllCheckbox) return;

    // Platformlar dinamik yüklendiği için listeyi her işlemde tazelemeliyiz
    const getPlatformCheckboxes = () => document.querySelectorAll('input[name="platforms"]');

    const syncSelectAllState = () => {
        const platformCheckboxes = getPlatformCheckboxes();
        if (platformCheckboxes.length === 0) return;
        
        const allChecked = Array.from(platformCheckboxes).every(cb => cb.checked);
        selectAllCheckbox.checked = allChecked;
    };

    // Ana checkbox'a tıklandığında hepsini değiştir
    selectAllCheckbox.addEventListener('change', () => {
        const platformCheckboxes = getPlatformCheckboxes();
        platformCheckboxes.forEach(cb => {
            cb.checked = selectAllCheckbox.checked;
        });
    });

    // Alt checkbox'lardan biri değiştiğinde ana checkbox'ı güncelle
    // Event delegation kullanarak daha sağlam hale getiriyoruz
    const container = document.getElementById('platform-selection-container');
    if (container) {
        container.addEventListener('change', (e) => {
            if (e.target.name === 'platforms') {
                syncSelectAllState();
            }
        });
    }

    // İlk yüklemede durumu eşitle
    syncSelectAllState();
};

// *** LATE BAĞLANTI FONKSİYONLARI ***

// Polling Helper Functions START //
const getLateStatusSnapshot = async () => {
    const headers = getAuthHeaders(); 
    if (!headers) throw new Error("JWT missing for status check.");
    const profileId = typeof state.lateProfileId === 'string' ? state.lateProfileId.trim() : '';
    if (!/^[a-f0-9]{24}$/i.test(profileId)) {
        throw new Error("Social media profile is not ready. Please refresh the page.");
    }

    const response = await fetch(LATE_POLLING_URL, { 
        method: 'POST', 
        headers: {
            'Content-Type': 'application/json',
            ...headers
        },
        body: JSON.stringify({ lateProfileId: profileId }) 
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Polling check failed: ${errorText}`);
    }
    
    const responseText = await response.text();
    try {
        return JSON.parse(responseText);
    } catch (e) {
        return { body: responseText }; 
    }
};

/**
 * LATE VS LATE POLLING MEKANİZMASI
 * @param {Array} initialAccountIds - İşlem başlamadan hemen önce Late'ten alınan ID listesi
 */
const startLatePolling = async (initialAccounts, targetPlatform) => {
    if (latePollingInterval) clearInterval(latePollingInterval);
    const POLL_INTERVAL = 3000;
    const TIMEOUT = 5 * 60 * 1000;
    const startTime = Date.now();

    // Polling başladığı andaki bu platformun son güncelleme zamanını sakla
    const targetAtStart = initialAccounts.find(acc => acc.platform === targetPlatform);
    const initialUpdateDate = targetAtStart ? targetAtStart.updatedAt : null;

    return new Promise((resolve, reject) => {
        latePollingInterval = setInterval(async () => {
            if (latePopupRef && latePopupRef.closed) {
                clearInterval(latePollingInterval);
                reject(new Error("Popup closed manually."));
                return;
            }
            if (Date.now() - startTime > TIMEOUT) {
                clearInterval(latePollingInterval);
                if (latePopupRef && !latePopupRef.closed) latePopupRef.close();
                reject(new Error("Connection timed out."));
                return;
            }

            try {
                const current = await getLateStatusSnapshot();
                const currentData = Array.isArray(current) ? current[0] : current;
                const currentAccounts = currentData.accounts || [];
                const targetAccount = currentAccounts.find(acc => acc.platform === targetPlatform);

                // KAPATMA ŞARTI:
                // 1. Ya yeni bir ID gelmiş olmalı (İlk bağlama)
                // 2. Ya da updatedAt değeri değişmiş olmalı (Reconnect başarılı)
                const isNew = !targetAtStart && targetAccount;
                const isUpdated = targetAccount && initialUpdateDate && targetAccount.updatedAt !== initialUpdateDate;

                if (isNew || isUpdated) {
                    // İşlem bitti! Kullanıcıya dropdown'a tıklama şansı vermeden kapat.
                    setTimeout(() => {
                        clearInterval(latePollingInterval);
                        if (latePopupRef && !latePopupRef.closed) {
                            latePopupRef.close(); 
                        }
                        resolve(true);
                    }, 1000); 
                    return;
                }
            } catch (err) { console.error('Polling error:', err); }
        }, POLL_INTERVAL);
    });
};

// Polling Helper Functions END //

const initiateLateConnection = async (platform) => {
    const statusTextEl = document.getElementById(`status-${platform}`);
    if (statusTextEl && statusTextEl.textContent === 'CONNECTED') {
        alert(`${platform.toUpperCase()} is already connected and active.`);
        return; 
    }

    if (!state.lateProfileId) { alert('Error: Late Profile ID missing.'); return; }

    const platformBtn = document.querySelector(`.platform-connect-btn[data-platform="${platform}"]`);
    const originalHTML = platformBtn.innerHTML;

    if (platformBtn) {
        platformBtn.disabled = true;
        platformBtn.textContent = `${platform.charAt(0).toUpperCase() + platform.slice(1)} Setup...`; 
    }

    try {
        // SNAPSHOT: Polling'e kıyas yapabilmesi için tüm hesapları gönderiyoruz
        const initialLateData = await getLateStatusSnapshot();
        const initialData = Array.isArray(initialLateData) ? initialLateData[0] : initialLateData;
        const initialAccounts = initialData.accounts || [];

        const response = await fetch(LATE_GET_CONNECT_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
            body: JSON.stringify({ businessId: state.businessId, platform: platform })
        });
        const data = await response.json();
        
        latePopupRef = window.open(data.connectEndpoint, 'LateAuth', 'width=800,height=800');
        if (!latePopupRef) throw new Error("Popup blocked!");

        // DEĞİŞEN SATIR: Artık sadece ID'leri değil, initialAccounts listesini gönderiyoruz
        await startLatePolling(initialAccounts, platform); 

        await saveLateConnectionData(); 
        alert(`Success: ${platform.toUpperCase()} connected!`);

    } catch (error) {
        console.error('Error:', error);
        alert(`Error: ${error.message}`);
        if (platformBtn) platformBtn.innerHTML = originalHTML;
    } finally {
        if (latePollingInterval) clearInterval(latePollingInterval);
        latePollingInterval = null;
        latePopupRef = null;
        if (platformBtn) { platformBtn.innerHTML = originalHTML; platformBtn.disabled = false; }
        await renderConnectionStatus(); 
    }
};

// Use Zernio's explicit status flags; tokenExpiresAt is informational only.
const getPlatformConnectionState = (accounts, platform, savedId) => {
    const matches = accounts.filter(acc => acc.platform === platform);
    if (matches.length === 0) return 'disconnected';
    const selected = savedId
        ? matches.find(acc => acc._id === savedId)
        : (matches.length === 1 ? matches[0] : null);
    if (!selected) return 'unknown';
    if (selected.needsReconnection === true || selected.isActive === false) return 'reconnect';
    if (selected.isActive === true && selected.needsReconnection !== true) return 'connected';
    return 'unknown';
};

const extractLateAccounts = (payload) => {
    if (Array.isArray(payload?.accounts)) return payload.accounts;
    if (Array.isArray(payload) && Array.isArray(payload[0]?.accounts)) return payload[0].accounts;
    if (Array.isArray(payload) && payload.every(acc => typeof acc?.platform === 'string')) return payload;
    throw new Error('Invalid accounts response.');
};

const renderConnectionStatus = async () => {
    document.querySelectorAll('.connection-status-text').forEach(el => {
        el.textContent = 'Checking...';
        el.className = 'connection-status-text';
    });
    
    const headers = getAuthHeaders(); 
    if (!headers) return;

    try {
        const response = await fetch(LATE_GET_STATUS_URL, { method: 'GET', headers: headers, cache: 'no-store' });
        if (!response.ok) throw new Error('Connection status request failed.');
        const rawData = await response.json();
        const data = Array.isArray(rawData) ? rawData[0] : rawData;
        state.lateProfileId = typeof data?.lateProfileId === 'string' ? data.lateProfileId.trim() : null;
        state.latePlatformIds = Object.fromEntries(Object.entries(data?.platforms ?? {}).map(([platform, value]) => [platform, value?.id]));
        if (!/^[a-f0-9]{24}$/i.test(state.lateProfileId ?? '')) throw new Error('Social media profile is not ready.'); 

        const healthResponse = await fetch('https://ops.synqbrand.com/webhook/late-system-health-check', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...headers },
            body: JSON.stringify({ lateProfileId: state.lateProfileId })
        });
        if (!healthResponse.ok) throw new Error('Account health request failed.');
        const accountsList = extractLateAccounts(await healthResponse.json());

        document.querySelectorAll('.platform-connect-btn').forEach(button => {
            const platform = button.dataset.platform;
            const statusTextEl = document.getElementById(`status-${platform}`);
            
            if (platform === 'googlebusiness') {
                const isGrow = state.userPackage && state.userPackage.includes('grow');
                const isPro = state.userPackage && state.userPackage.includes('pro');
                if (!(isGrow || isPro)) {
                    button.parentElement.style.display = 'none';
                    return;
                }
            }

            const connectionState = getPlatformConnectionState(accountsList, platform, state.latePlatformIds[platform]);

            button.classList.remove('is-connected', 'needs-reconnect');
            statusTextEl.className = 'connection-status-text';

            if (connectionState === 'reconnect') {
                button.classList.add('needs-reconnect');
                statusTextEl.textContent = 'NEEDS RECONNECT';
                statusTextEl.classList.add('warning');
            } else if (connectionState === 'connected') {
                button.classList.add('is-connected');
                statusTextEl.textContent = 'CONNECTED';
                statusTextEl.classList.add('connected');
            } else if (connectionState === 'disconnected') {
                statusTextEl.textContent = 'NOT CONNECTED';
                statusTextEl.classList.add('disconnected');
            } else {
                statusTextEl.textContent = 'STATUS UNAVAILABLE';
                statusTextEl.classList.add('warning');
            }
        });

    } catch (error) {
        document.querySelectorAll(".platform-connect-btn").forEach(button => {
            button.classList.remove("is-connected", "needs-reconnect");
            const status = document.getElementById(`status-${button.dataset.platform}`);
            if (status) {
                status.className = "connection-status-text warning";
                status.textContent = "STATUS UNAVAILABLE";
            }
        });
        console.error("Status update error:", error);
    }
};



// *** VERİ KAYDETME FONKSİYONU (OTOMATİK ÇALIŞAN VERSİYON) ***
const saveLateConnectionData = async () => {
    // Buton referanslarını sildik çünkü buton artık HTML'de yok.
    const headers = getAuthHeaders();
    if (!headers) { handleLogout(); return; }

    try {
        // NocoDB'yi güncelleyen n8n workflow'unu tetikler
        const response = await fetch(LATE_SAVE_DATA_URL, { method: 'POST', headers: headers });
        if (!response.ok) throw new Error(`Data save failed`);
        
        // İşlem başarılı olduğunda buton yerine sadece konsola yazıyoruz 
        // ve arayüzdeki yeşil/turuncu butonları güncelliyoruz.
        console.log('NocoDB Sync Successful!');
        renderConnectionStatus(); 
        
    } catch (error) {
        console.error("NocoDB Save Error:", error);
        // Hata durumunda kullanıcıyı bilgilendirmek istersen alert kullanabilirsin
        alert("Account connected but failed to save in profile. Please try refreshing.");
    }
};


// Meta Ads campaign guide
// ISO 3166-1 alpha-2 country codes (including territories).
const adCountryIsoCodes = new Set(`AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW`.split(' '));
const adCountryCodes = new Map();
const adCurrencyCodes = new Set(typeof Intl.supportedValuesOf === 'function'
    ? Intl.supportedValuesOf('currency')
    : ['USD', 'EUR', 'TRY', 'GBP', 'CAD', 'AUD', 'CHF', 'JPY', 'INR', 'BRL', 'AED', 'SAR']);
const populateAdCountries = () => {
    const list = document.getElementById('ad-country-list');
    if (!list || list.options.length || !Intl.DisplayNames) return;
    const displayNames = new Intl.DisplayNames(['en'], { type: 'region' });
    const options = [];
    for (const code of adCountryIsoCodes) {
        const name = displayNames.of(code);
        if (!name || name === code) continue;
        adCountryCodes.set(name.toLowerCase(), code);
        options.push(name);
    }
    options.sort((a, b) => a.localeCompare(b, 'en'));
    list.replaceChildren(...options.map(name => {
        const option = document.createElement('option');
        option.value = name;
        return option;
    }));
};

const populateAdCurrencies = () => {
    const select = document.getElementById('ad-currency');
    const selected = select.value;
    const locale = document.getElementById('ad-language').value || 'en';
    let currencyNames;
    try {
        currencyNames = new Intl.DisplayNames([locale], { type: 'currency' });
    } catch (_) {
        currencyNames = null;
    }
    const common = new Set(['USD', 'EUR', 'GBP', 'TRY', 'CAD', 'AUD']);
    const label = code => {
        if (locale === 'tr' && code === 'TRY') return 'Türk Lirası (TRY)';
        const name = currencyNames?.of(code) || code;
        const capitalized = name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
        return `${capitalized} (${code})`;
    };
    const makeOption = code => {
        const option = document.createElement('option');
        option.value = code;
        option.textContent = label(code);
        return option;
    };
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Select a currency';
    const popularGroup = document.createElement('optgroup');
    popularGroup.label = 'Common currencies';
    for (const code of common) {
        if (adCurrencyCodes.has(code)) popularGroup.appendChild(makeOption(code));
    }
    const otherGroup = document.createElement('optgroup');
    otherGroup.label = 'Other currencies';
    const others = [...adCurrencyCodes].filter(code => !common.has(code));
    others.sort((a, b) => label(a).localeCompare(label(b), locale));
    for (const code of others) otherGroup.appendChild(makeOption(code));
    select.replaceChildren(placeholder, popularGroup, otherGroup);
    select.value = selected && adCurrencyCodes.has(selected) ? selected : '';
};

const showAdPlatformSelection = () => {
    customerPanel.style.display = 'none';
    metaAdFormSection.style.display = 'none';
    adPlatformsSection.style.display = 'block';
};

const showMetaAdForm = () => {
    adPlatformsSection.style.display = 'none';
    metaAdFormSection.style.display = 'block';
    metaAdStatus.textContent = '';
    metaAdStatus.className = '';
};

const updateAdDestinationField = () => {
    const type = adDestinationType.value;
    const field = document.getElementById('ad-destination-value');
    const label = document.getElementById('ad-destination-value-label');
    const help = document.getElementById('ad-destination-help');
    const config = {
        website: ['Website or landing page URL', 'Use the page where visitors can take the action. If blank, your Business Profile website may be used.', 'url', false],
        product_page: ['Product page URL', 'Enter the exact page for the product in this ad.', 'url', true],
        whatsapp: ['WhatsApp number', 'Include country code, for example +12025550100.', 'tel', true],
        instagram_dm: ['Instagram username or profile URL', 'The account people will message.', 'text', false],
        messenger: ['Facebook Page URL', 'The page people will message.', 'url', false]
    }[type];
    adDestinationValueGroup.hidden = !config;
    field.required = Boolean(config?.[3]);
    field.disabled = !config;
    if (config) {
        label.textContent = config[0];
        help.textContent = config[1];
        field.type = config[2];
    } else {
        field.value = '';
        field.type = 'text';
    }
};

const updateAdBudgetFields = () => {
    const userBudget = adBudgetMode.value === 'user_defined';
    adBudgetFields.hidden = !userBudget;
    for (const input of adBudgetFields.querySelectorAll('input, select')) {
        input.disabled = !userBudget;
    }
    document.getElementById('ad-budget-amount').required = userBudget;
    document.getElementById('ad-budget-type').required = userBudget;
    document.getElementById('ad-duration').required = userBudget;
    updateAdBudgetPreview();
};

function updateAdBudgetPreview() {
    const amount = Number(document.getElementById('ad-budget-amount').value);
    const days = Number(document.getElementById('ad-duration').value);
    const type = document.getElementById('ad-budget-type').value;
    const preview = document.getElementById('ad-budget-preview');
    if (adBudgetMode.value !== 'user_defined' || !(amount > 0) || !(days > 0)) {
        preview.textContent = '';
        return;
    }
    const total = type === 'daily' ? amount * days : amount;
    const currency = document.getElementById('ad-currency').value.trim().toUpperCase();
    preview.textContent = `Estimated total for ${days} days: ${total.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${currency}`;
}

const initializeMetaAdForm = () => {
    populateAdCountries();
    populateAdCurrencies();
    updateAdDestinationField();
    updateAdBudgetFields();
};

const handleMetaAdSubmit = async event => {
    event.preventDefault();
    if (!metaAdForm.reportValidity()) return;
    const headers = getAuthHeaders();
    if (!headers) {
        metaAdStatus.textContent = 'Your session has expired. Please log in again.';
        metaAdStatus.className = 'error';
        return;
    }

    const form = new FormData(metaAdForm);
    const value = field => String(form.get(field) || '').trim();
    const budgetMode = value('budget_mode');
    const userBudget = budgetMode === 'user_defined';
    const budgetAmount = userBudget ? Number(value('budget_amount')) : null;
    const durationDays = userBudget ? Number(value('duration_days')) : null;
    const maximumTotalBudget = value('maximum_total_budget')
        ? Number(value('maximum_total_budget')) : null;
    const country = value('target_country');
    const countryCode = /^[a-z]{2}$/i.test(country)
        ? country.toUpperCase()
        : (adCountryCodes.get(country.toLowerCase()) || '');
    const currency = value('currency').toUpperCase();
    const destinationType = value('destination_type');
    const destinationValue = adDestinationValue.disabled ? '' : value('destination_value');

    if (!adCountryIsoCodes.has(countryCode)) {
        const input = document.getElementById('ad-country');
        input.setCustomValidity('Select a country from the suggestions or enter a valid two-letter country code.');
        input.reportValidity();
        return;
    }

    if (!adCurrencyCodes.has(currency)) {
        const input = document.getElementById('ad-currency');
        input.setCustomValidity('Select a valid three-letter currency code from the suggestions.');
        input.reportValidity();
        return;
    }

    if (userBudget && maximumTotalBudget !== null) {
        const estimatedTotal = value('budget_type') === 'daily'
            ? budgetAmount * durationDays : budgetAmount;
        if (maximumTotalBudget < estimatedTotal - 0.001) {
            metaAdStatus.textContent = 'Your maximum total spending limit is below your planned budget. Please adjust one of them.';
            metaAdStatus.className = 'error';
            return;
        }
    }

    const request = {
        platform: 'meta',
        promotion_description: value('promotion_description'),
        offer_details: value('offer_details'),
        desired_result: value('desired_result'),
        destination_type: destinationType,
        destination_value: destinationValue,
        target_country_code: countryCode,
        target_country: country,
        target_location: value('target_location') || 'Nationwide',
        campaign_language: value('campaign_language'),
        budget_mode: budgetMode,
        budget_type: userBudget ? value('budget_type') : '',
        budget_amount: budgetAmount,
        currency,
        duration_days: durationDays,
        maximum_total_budget: maximumTotalBudget,
        reference_url: value('reference_url'),
        additional_notes: [
            value('additional_notes'),
            {
                housing: 'Advertiser indicates this specific ad concerns housing or real estate. Verify the applicable Meta Special Ad Category.',
                employment: 'Advertiser indicates this specific ad concerns jobs or employment. Verify the applicable Meta Special Ad Category.',
                financial: 'Advertiser indicates this specific ad concerns financial products or services. Verify the applicable Meta Special Ad Category.',
                politics: 'Advertiser indicates this specific ad concerns social issues, elections or politics. Verify the applicable Meta Special Ad Category.'
            }[value('ad_topic')] || ''
        ].filter(Boolean).join('\n')
    };

    metaAdSubmitButton.disabled = true;
    metaAdStatus.className = 'info';
    metaAdStatus.textContent = 'We are reviewing your campaign details using Meta advertising guidance that we update regularly. Our AI is preparing clear setup steps and ad copy for your business. This can take several minutes. Please keep this page open.';
    try {
        const response = await fetch(META_AD_GUIDE_WORKFLOW_URL, {
            method: 'POST',
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify(request)
        });
        const rawResult = await response.json().catch(() => ({}));
        const result = Array.isArray(rawResult) ? rawResult[0] || {} : rawResult;
        if (!response.ok || result.success !== true) {
            if (response.status === 401 || response.status === 403) {
                throw new Error('Your session has expired. Please log in again.');
            }
            throw new Error(typeof result.message === 'string' && result.message
                ? result.message : 'We could not create the campaign guide. Please try again.');
        }
        metaAdStatus.className = 'success';
        metaAdStatus.textContent = 'Your Meta Ads campaign guide has been sent to the email address registered in your SynqBrand Business Profile. Please check your inbox and spam folder.';
        metaAdForm.reset();
        initializeMetaAdForm();
        metaAdStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (error) {
        metaAdStatus.className = 'error';
        metaAdStatus.textContent = error.message || 'We could not create the campaign guide. Please try again.';
    } finally {
        metaAdSubmitButton.disabled = false;
    }
};

// Event Listeners (Son Eklemelerle Birlikte)
document.getElementById('show-ad-platforms-btn').addEventListener('click', showAdPlatformSelection);
document.getElementById('show-meta-ad-form-btn').addEventListener('click', showMetaAdForm);
document.getElementById('back-to-panel-from-ad-platforms-btn').addEventListener('click', showCustomerPanel);
document.getElementById('back-to-ad-platforms-btn').addEventListener('click', showAdPlatformSelection);
adDestinationType.addEventListener('change', updateAdDestinationField);
document.getElementById('ad-country').addEventListener('input', event => event.target.setCustomValidity(''));
document.getElementById('ad-language').addEventListener('change', populateAdCurrencies);
document.getElementById('ad-currency').addEventListener('change', event => event.target.setCustomValidity(''));
adBudgetMode.addEventListener('change', updateAdBudgetFields);
for (const id of ['ad-budget-type', 'ad-budget-amount', 'ad-duration', 'ad-currency']) {
    document.getElementById(id).addEventListener('input', updateAdBudgetPreview);
}
metaAdForm.addEventListener('submit', handleMetaAdSubmit);
initializeMetaAdForm();
loginForm.addEventListener('submit', handleLogin);
postForm.addEventListener('submit', handlePostSubmit);
logoutBtn.addEventListener('click', handleLogout);
showFormBtn.addEventListener('click', () => { resetPostForm(); customerPanel.style.display = 'none'; postFormSection.style.display = 'block'; });
backToPanelBtn.addEventListener('click', () => { const isResultState = backToPanelBtn.textContent === 'Create Another Post'; if (isResultState) { resetPostForm(); } else { postFormSection.style.display = 'none'; customerPanel.style.display = 'block'; } });
showApprovalPortalBtn.addEventListener('click', showApprovalPortal);
backToPanelFromApprovalBtn.addEventListener('click', showCustomerPanel);
modalCloseBtn.addEventListener('click', closeApprovalModal);
approvalModal.addEventListener('click', (event) => { if (event.target === approvalModal) { closeApprovalModal(); } });
modalSaveBtn.addEventListener('click', handleSaveChanges);
modalCancelBtn.addEventListener('click', closeApprovalModal);
publishApprovedBtn.addEventListener('click', handlePublishApproved);
bulkSelectAll.addEventListener('change', () => { const isChecked = bulkSelectAll.checked; const actionableCheckboxes = approvalGalleryContainer.querySelectorAll('.bulk-select-checkbox'); actionableCheckboxes.forEach(cb => { cb.checked = isChecked; const postId = parseInt(cb.dataset.postId); const isAlreadySelected = state.selectedPosts.includes(postId); if (isChecked && !isAlreadySelected) { state.selectedPosts.push(postId); } else if (!isChecked && isAlreadySelected) { state.selectedPosts = state.selectedPosts.filter(id => id !== postId); } }); updateBulkActionsState(); });
bulkApproveBtn.addEventListener('click', handleBulkApprove);
showConnectPageBtn.addEventListener('click', showConnectPage);
backToPanelFromConnectBtn.addEventListener('click', hideConnectPage);
platformButtonsContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.platform-connect-btn');
    if (btn) initiateLateConnection(btn.dataset.platform);
});
onboardingLogoutBtn.addEventListener('click', handleLogout);
pendingLogoutBtn.addEventListener('click', handleLogout);

// --- YENİ EKLENEN BUTONLARIN LİSTENER'LARI ---
document.getElementById('show-change-password-btn').addEventListener('click', showChangePasswordPage);
document.getElementById('back-to-panel-from-pw-btn').addEventListener('click', hideChangePasswordPage);
document.getElementById('change-password-form').addEventListener('submit', handleChangePassword);
manageBillingBtn.addEventListener('click', openDodoCustomerPortal);

const initializePortal = async () => {
    const token = localStorage.getItem('jwtToken');

    if (!token) {
        return;
    }

    const decodedToken = parseJwt(token);

    if (!decodedToken || !decodedToken.role) {
        handleLogout();
        return;
    }

    state.userPackage = decodedToken.planId;

    if (getWordPressConnectParams()) {
        try {
            await completeWordPressConnection();
        } catch (error) {
            console.error(
                'WordPress connection error:',
                error
            );

            loginSection.style.display = 'block';
            customerPanel.style.display = 'none';

            setStatus(
                statusDiv,
                error.message,
                'error'
            );
        }

        return;
    }

    await routeUserByRole(
        decodedToken.role,
        decodedToken.username
    );

    applyPackagePolicy(decodedToken.planId);
};

if (document.readyState === 'loading') {
    window.addEventListener(
        'DOMContentLoaded',
        initializePortal
    );
} else {
    initializePortal();
}

// --- FAZ 3: PAKET BAZLI DINAMIK UI KONTROLÜ ---
const applyPackagePolicy = (planId, retryCount = 0) => {
if (!planId) return;

const id = planId.toLowerCase();

// DOĞRUDAN TAM ID İSİMLERİ İLE HEDEFLEME
const blogSection = document.getElementById('section-blog');
const gbpSection = document.getElementById('section-gbp');
const etsySection = document.getElementById('section-etsy');
const gbpCheckbox = document.getElementById('wrapper-gbp-checkbox');

// Eğer ana bölümler henüz yüklenmediyse tekrar dene (Max 2 saniye/20 deneme)
if (!blogSection && retryCount < 20) {
setTimeout(() => applyPackagePolicy(planId, retryCount + 1), 100);
return;
}

// Paket Mantığı
const isGrow = id.includes('grow');
const isEtsy = id.includes('etsy');
const isPro = id.includes('pro');

const hasGBP = isGrow || isPro;
const hasBlog = isGrow || (isEtsy && isPro);

// Gizleme İşlemleri (Tüm hiyerarşiyi gizlemek için)
if (blogSection) {
blogSection.style.display = hasBlog ? 'block' : 'none';
}

if (gbpSection) {
gbpSection.style.display = hasGBP ? 'block' : 'none';
}

if (gbpCheckbox) {
gbpCheckbox.style.display = hasGBP ? 'block' : 'none';
}

if (etsySection) {
etsySection.style.display = isEtsy ? 'block' : 'none';
}

console.log('Sistem Başarıyla Uygulandı: ' + id + ' (Deneme: ' + retryCount + ')');
};
