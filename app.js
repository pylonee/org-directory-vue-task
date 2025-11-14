const { createApp } = Vue;

createApp({
    data() {
        return {
            organizations: [
                {
                    id: 1,
                    name: 'ООО "Вектор"',
                    director: 'Иванов И. И',
                    phone: '+7 000 123 4567',
                    address: { city: 'Москва', street: 'Ленина', house: '1' }
                },
                {
                    id: 2,
                    name: 'ИП Сидоров С. С.',
                    director: 'Сидоров С.С.',
                    phone: '+7 000 56 7899',
                    address: { city: 'Санкт-Петербург', street: 'Невский проспект', house: '2' }
                },
                {
                    id: 3,
                    name: 'ООО "Компания 3"',
                    director: 'Петров А. А.',
                    phone: '+7 111 222 33 44',
                    address: { city: 'Самара', street: 'Тульская', house: '3' }
                },
                {
                    id: 4,
                    name: 'ООО "Компания 4"',
                    director: 'Сидоров А. В.',
                    phone: '+7 000 111 11 11',
                    address: { city: 'Сочи', street: 'Морская', house: '4' }
                },
                {
                    id: 5,
                    name: 'ООО "Компания 5"',
                    director: 'Фамильев И. О.',
                    phone: '+7 000 111 22 33',
                    address: { city: 'Москва', street: 'Московская', house: '5' }
                },
                {
                    id: 6,
                    name: 'ИП "Компания 6"',
                    director: 'Геральт из Ривии',
                    phone: '+7 888 888 88 88',
                    address: { city: 'Каэрморхен', street: 'Первая', house: '1' }
                },
                
            ],
            currentPage: 1,
            pageSize: 5,
            sortField: null,
            sortDirection: 'asc',
            searchTerm: '',
            showModal: false,
            editingId: null,
            formData: {
                name: '',
                director: '',
                phone: '',
                city: '',
                street: '',
                house: ''
            }
        }
    },
    computed: {
        filteredOrganizations() {
            let filtered = this.organizations;
            
            // Фильтрация по ФИО директора
            if (this.searchTerm) {
                filtered = filtered.filter(org => 
                    org.director.toLowerCase().includes(this.searchTerm.toLowerCase())
                );
            }
            
            // Сортировка
            if (this.sortField) {
                filtered = filtered.sort((a, b) => {
                    const aVal = a[this.sortField];
                    const bVal = b[this.sortField];
                    
                    if (typeof aVal === 'string' && typeof bVal === 'string') {
                        return this.sortDirection === 'asc' 
                            ? aVal.localeCompare(bVal)
                            : bVal.localeCompare(aVal);
                    }
                    return 0;
                });
            }
            
            return filtered;
        },
        paginatedOrganizations() {
            const startIndex = (this.currentPage - 1) * this.pageSize;
            return this.filteredOrganizations.slice(startIndex, startIndex + this.pageSize);
        },
        totalPages() {
            return Math.ceil(this.filteredOrganizations.length / this.pageSize);
        },
        isFormValid() {
            return this.formData.name && 
                   this.formData.director && 
                   this.formData.phone && 
                   this.formData.city && 
                   this.formData.street && 
                   this.formData.house;
        }
    },
    methods: {
        getFullAddress(address) {
            return `${"г. " + address.city}, ${"ул. " + address.street}, ${"д. " + address.house}`;
        },
        handleSort(field) {
            if (this.sortField === field) {
                this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
            } else {
                this.sortField = field;
                this.sortDirection = 'asc';
            }
        },
        prevPage() {
            if (this.currentPage > 1) {
                this.currentPage--;
            }
        },
        nextPage() {
            if (this.currentPage < this.totalPages) {
                this.currentPage++;
            }
        },
        showAddModal() {
            this.editingId = null;
            this.formData = {
                name: '',
                director: '',
                phone: '',
                city: '',
                street: '',
                house: ''
            };
            this.showModal = true;
        },
        showEditModal(organization) {
            this.editingId = organization.id;
            this.formData = {
                name: organization.name,
                director: organization.director,
                phone: organization.phone,
                city: organization.address.city,
                street: organization.address.street,
                house: organization.address.house
            };
            this.showModal = true;
        },
        hideModal() {
            this.showModal = false;
        },
        handleSubmit() {
            if (!this.isFormValid) return;
            
            const organizationData = {
                name: this.formData.name,
                director: this.formData.director,
                phone: this.formData.phone,
                address: {
                    city: this.formData.city,
                    street: this.formData.street,
                    house: this.formData.house
                }
            };
            
            if (this.editingId) {
                // Редактирование
                const index = this.organizations.findIndex(org => org.id === this.editingId);
                if (index !== -1) {
                    this.organizations[index] = { ...organizationData, id: this.editingId };
                }
            } else {
                // Добавление
                const newId = Math.max(...this.organizations.map(o => o.id)) + 1;
                this.organizations.push({ ...organizationData, id: newId });
            }
            
            this.hideModal();
        },
        deleteOrganization(id, event) {
            event.stopPropagation();
            if (confirm('Вы уверены, что хотите удалить эту организацию?')) {
                this.organizations = this.organizations.filter(org => org.id !== id);
                if (this.paginatedOrganizations.length === 0 && this.currentPage > 1) {
                    this.currentPage--;
                }
            }
        },
        getSortClass(field) {
            if (this.sortField === field) {
                return this.sortDirection === 'asc' ? 'sorted-asc' : 'sorted-desc';
            }
            return '';
        }
    },
    template: `
        <div class="container">
            <header class="header">
                <h1>Справочник организаций</h1>
            </header>
            
            <main class="main">
                <div class="controls">
                    <input 
                        type="text" 
                        class="search-input" 
                        placeholder="Найти по ФИО..."
                        v-model="searchTerm"
                    >
                    <button @click="showAddModal" class="btn btn-primary">Добавить</button>
                </div>
                
                <div class="table-container">
                    <table class="organizations-table">
                        <thead>
                            <tr>
                                <th 
                                    :class="getSortClass('name')"
                                    @click="handleSort('name')"
                                >
                                    Название организации
                                </th>
                                <th 
                                    :class="getSortClass('director')"
                                    @click="handleSort('director')"
                                >
                                    ФИО директора
                                </th>
                                <th>Номер телефона</th>
                                <th>Адрес</th>
                                <th class="actions-column"></th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr 
                                v-for="org in paginatedOrganizations" 
                                :key="org.id"
                                @click="showEditModal(org)"
                            >
                                <td>{{ org.name }}</td>
                                <td>{{ org.director }}</td>
                                <td>{{ org.phone }}</td>
                                <td>{{ getFullAddress(org.address) }}</td>
                                <td class="actions-column">
                                    <button 
                                        class="delete-btn" 
                                        @click="deleteOrganization(org.id, $event)"
                                    >
                                        ×
                                    </button>
                                </td>
                            </tr>
                            <tr v-if="paginatedOrganizations.length === 0">
                                <td colspan="5" style="text-align: center; padding: 20px;">
                                    Организации не найдены
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                
                <div class="pagination">
                    <button @click="prevPage" :disabled="currentPage === 1" class="btn btn-secondary">
                        Назад
                    </button>
                    <span class="page-info">Страница {{ currentPage }} из {{ totalPages }}</span>
                    <button @click="nextPage" :disabled="currentPage === totalPages || totalPages === 0" class="btn btn-secondary">
                        Вперед
                    </button>
                </div>
            </main>
        </div>

        <!-- Модальное окно -->
        <div v-if="showModal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>{{ editingId ? 'Редактировать организацию' : 'Добавить организацию' }}</h2>
                    <span class="close" @click="hideModal">&times;</span>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label for="name">Название организации:</label>
                        <input type="text" id="name" v-model="formData.name" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="director">ФИО директора:</label>
                        <input type="text" id="director" v-model="formData.director" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="phone">Номер телефона:</label>
                        <input type="tel" id="phone" v-model="formData.phone" required>
                    </div>
                    
                    <div class="address-group">
                        <h3>Адрес:</h3>
                        <div class="form-group">
                            <label for="city">Город:</label>
                            <input type="text" id="city" v-model="formData.city" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="street">Улица:</label>
                            <input type="text" id="street" v-model="formData.street" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="house">Дом:</label>
                            <input type="text" id="house" v-model="formData.house" required>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button @click="hideModal" class="btn btn-secondary">Отмена</button>
                    <button 
                        @click="handleSubmit" 
                        :disabled="!isFormValid" 
                        class="btn btn-primary"
                    >
                        OK
                    </button>
                </div>
            </div>
        </div>
    `
}).mount('#app');