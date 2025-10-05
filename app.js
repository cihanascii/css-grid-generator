// CSS Grid Generator
class GridGenerator {
    constructor() {
        this.gridPreview = document.getElementById('grid-preview');
        this.settings = {
            columns: 3,
            rows: 3,
            columnGap: 10,
            columnGapUnit: 'px',
            rowGap: 10,
            rowGapUnit: 'px',
            columnSizes: ['1fr', '1fr', '1fr'],
            rowSizes: ['1fr', '1fr', '1fr'],
            justifyItems: 'stretch',
            alignItems: 'stretch',
            justifyContent: 'start',
            alignContent: 'start'
        };
        this.items = [];
        this.selectedItem = null;
        this.itemCount = 0;

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateSizeInputs();
        this.addDefaultItems();
        this.updateGrid();
    }

    setupEventListeners() {
        // Column/Row count
        document.getElementById('columns').addEventListener('change', (e) => {
            this.settings.columns = parseInt(e.target.value) || 1;
            this.updateSizeInputs();
            this.updateGrid();
        });

        document.getElementById('rows').addEventListener('change', (e) => {
            this.settings.rows = parseInt(e.target.value) || 1;
            this.updateSizeInputs();
            this.updateGrid();
        });

        // Increment buttons
        document.querySelectorAll('.increment-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = document.getElementById(btn.dataset.target);
                const delta = parseInt(btn.dataset.delta);
                const newValue = Math.max(1, Math.min(12, parseInt(target.value) + delta));
                target.value = newValue;
                target.dispatchEvent(new Event('change'));
            });
        });

        // Gaps
        document.getElementById('column-gap').addEventListener('input', (e) => {
            this.settings.columnGap = parseInt(e.target.value) || 0;
            this.updateGrid();
        });

        document.getElementById('column-gap-unit').addEventListener('change', (e) => {
            this.settings.columnGapUnit = e.target.value;
            this.updateGrid();
        });

        document.getElementById('row-gap').addEventListener('input', (e) => {
            this.settings.rowGap = parseInt(e.target.value) || 0;
            this.updateGrid();
        });

        document.getElementById('row-gap-unit').addEventListener('change', (e) => {
            this.settings.rowGapUnit = e.target.value;
            this.updateGrid();
        });

        // Alignment
        ['justify-items', 'align-items', 'justify-content', 'align-content'].forEach(prop => {
            document.getElementById(prop).addEventListener('change', (e) => {
                this.settings[this.toCamelCase(prop)] = e.target.value;
                this.updateGrid();
            });
        });

        // Templates
        document.querySelectorAll('.template-btn').forEach(btn => {
            btn.addEventListener('click', () => this.loadTemplate(btn.dataset.template));
        });

        // Add/Clear items
        document.getElementById('add-item-btn').addEventListener('click', () => this.addItem());
        document.getElementById('clear-items-btn').addEventListener('click', () => this.clearItems());

        // Reset
        document.getElementById('reset-btn').addEventListener('click', () => this.reset());

        // Copy CSS
        document.getElementById('copy-btn').addEventListener('click', () => this.copyCSS());

        // Code tabs
        document.querySelectorAll('.code-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.code-tab').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.code-block').forEach(b => b.classList.remove('active'));
                tab.classList.add('active');
                document.getElementById(`${tab.dataset.tab}-code`).classList.add('active');
            });
        });

        // Item editor
        document.getElementById('close-editor-btn').addEventListener('click', () => this.closeItemEditor());
        document.getElementById('delete-item-btn').addEventListener('click', () => this.deleteSelectedItem());

        // Item editor inputs
        ['item-col-start', 'item-col-end', 'item-row-start', 'item-row-end'].forEach(id => {
            document.getElementById(id).addEventListener('input', () => this.updateSelectedItem());
        });

        ['item-justify-self', 'item-align-self'].forEach(id => {
            document.getElementById(id).addEventListener('change', () => this.updateSelectedItem());
        });
    }

    updateSizeInputs() {
        // Update column sizes
        const columnContainer = document.getElementById('column-sizes');
        while (this.settings.columnSizes.length < this.settings.columns) {
            this.settings.columnSizes.push('1fr');
        }
        this.settings.columnSizes = this.settings.columnSizes.slice(0, this.settings.columns);

        columnContainer.innerHTML = this.settings.columnSizes.map((size, i) => `
            <div class="size-input-row">
                <span>${i + 1}</span>
                <input type="text" value="${size}" data-type="column" data-index="${i}">
            </div>
        `).join('');

        // Update row sizes
        const rowContainer = document.getElementById('row-sizes');
        while (this.settings.rowSizes.length < this.settings.rows) {
            this.settings.rowSizes.push('1fr');
        }
        this.settings.rowSizes = this.settings.rowSizes.slice(0, this.settings.rows);

        rowContainer.innerHTML = this.settings.rowSizes.map((size, i) => `
            <div class="size-input-row">
                <span>${i + 1}</span>
                <input type="text" value="${size}" data-type="row" data-index="${i}">
            </div>
        `).join('');

        // Add listeners
        document.querySelectorAll('.size-input-row input').forEach(input => {
            input.addEventListener('input', (e) => {
                const type = e.target.dataset.type;
                const index = parseInt(e.target.dataset.index);
                if (type === 'column') {
                    this.settings.columnSizes[index] = e.target.value || '1fr';
                } else {
                    this.settings.rowSizes[index] = e.target.value || '1fr';
                }
                this.updateGrid();
            });
        });
    }

    addDefaultItems() {
        const count = Math.min(this.settings.columns * this.settings.rows, 6);
        for (let i = 0; i < count; i++) {
            this.addItem(false);
        }
    }

    addItem(update = true) {
        this.itemCount++;
        this.items.push({
            id: this.itemCount,
            colStart: null,
            colEnd: null,
            rowStart: null,
            rowEnd: null,
            justifySelf: '',
            alignSelf: ''
        });

        if (update) {
            this.updateGrid();
        }
    }

    clearItems() {
        this.items = [];
        this.itemCount = 0;
        this.selectedItem = null;
        this.closeItemEditor();
        this.updateGrid();
    }

    updateGrid() {
        // Apply grid styles
        this.gridPreview.style.gridTemplateColumns = this.settings.columnSizes.join(' ');
        this.gridPreview.style.gridTemplateRows = this.settings.rowSizes.join(' ');
        this.gridPreview.style.columnGap = `${this.settings.columnGap}${this.settings.columnGapUnit}`;
        this.gridPreview.style.rowGap = `${this.settings.rowGap}${this.settings.rowGapUnit}`;
        this.gridPreview.style.justifyItems = this.settings.justifyItems;
        this.gridPreview.style.alignItems = this.settings.alignItems;
        this.gridPreview.style.justifyContent = this.settings.justifyContent;
        this.gridPreview.style.alignContent = this.settings.alignContent;

        // Render items
        this.gridPreview.innerHTML = this.items.map(item => {
            let style = '';
            if (item.colStart) style += `grid-column-start: ${item.colStart};`;
            if (item.colEnd) style += `grid-column-end: ${item.colEnd};`;
            if (item.rowStart) style += `grid-row-start: ${item.rowStart};`;
            if (item.rowEnd) style += `grid-row-end: ${item.rowEnd};`;
            if (item.justifySelf) style += `justify-self: ${item.justifySelf};`;
            if (item.alignSelf) style += `align-self: ${item.alignSelf};`;

            const isSelected = this.selectedItem && this.selectedItem.id === item.id;

            return `<div class="grid-item${isSelected ? ' selected' : ''}" data-id="${item.id}" style="${style}">${item.id}</div>`;
        }).join('');

        // Add click listeners
        this.gridPreview.querySelectorAll('.grid-item').forEach(el => {
            el.addEventListener('click', () => this.selectItem(parseInt(el.dataset.id)));
        });

        this.updateCode();
    }

    selectItem(id) {
        this.selectedItem = this.items.find(item => item.id === id);

        if (this.selectedItem) {
            document.getElementById('item-editor').style.display = 'block';
            document.getElementById('editing-item-number').textContent = `#${id}`;

            document.getElementById('item-col-start').value = this.selectedItem.colStart || '';
            document.getElementById('item-col-end').value = this.selectedItem.colEnd || '';
            document.getElementById('item-row-start').value = this.selectedItem.rowStart || '';
            document.getElementById('item-row-end').value = this.selectedItem.rowEnd || '';
            document.getElementById('item-justify-self').value = this.selectedItem.justifySelf || '';
            document.getElementById('item-align-self').value = this.selectedItem.alignSelf || '';
        }

        this.updateGrid();
    }

    updateSelectedItem() {
        if (!this.selectedItem) return;

        this.selectedItem.colStart = parseInt(document.getElementById('item-col-start').value) || null;
        this.selectedItem.colEnd = parseInt(document.getElementById('item-col-end').value) || null;
        this.selectedItem.rowStart = parseInt(document.getElementById('item-row-start').value) || null;
        this.selectedItem.rowEnd = parseInt(document.getElementById('item-row-end').value) || null;
        this.selectedItem.justifySelf = document.getElementById('item-justify-self').value;
        this.selectedItem.alignSelf = document.getElementById('item-align-self').value;

        this.updateGrid();
    }

    deleteSelectedItem() {
        if (!this.selectedItem) return;

        this.items = this.items.filter(item => item.id !== this.selectedItem.id);
        this.selectedItem = null;
        this.closeItemEditor();
        this.updateGrid();
    }

    closeItemEditor() {
        document.getElementById('item-editor').style.display = 'none';
        this.selectedItem = null;
        this.updateGrid();
    }

    updateCode() {
        // Generate CSS
        let css = `.container {\n`;
        css += `  display: grid;\n`;
        css += `  grid-template-columns: ${this.settings.columnSizes.join(' ')};\n`;
        css += `  grid-template-rows: ${this.settings.rowSizes.join(' ')};\n`;

        if (this.settings.columnGap > 0 || this.settings.rowGap > 0) {
            if (this.settings.columnGap === this.settings.rowGap &&
                this.settings.columnGapUnit === this.settings.rowGapUnit) {
                css += `  gap: ${this.settings.columnGap}${this.settings.columnGapUnit};\n`;
            } else {
                css += `  column-gap: ${this.settings.columnGap}${this.settings.columnGapUnit};\n`;
                css += `  row-gap: ${this.settings.rowGap}${this.settings.rowGapUnit};\n`;
            }
        }

        if (this.settings.justifyItems !== 'stretch') {
            css += `  justify-items: ${this.settings.justifyItems};\n`;
        }
        if (this.settings.alignItems !== 'stretch') {
            css += `  align-items: ${this.settings.alignItems};\n`;
        }
        if (this.settings.justifyContent !== 'start') {
            css += `  justify-content: ${this.settings.justifyContent};\n`;
        }
        if (this.settings.alignContent !== 'start') {
            css += `  align-content: ${this.settings.alignContent};\n`;
        }

        css += `}\n`;

        // Item styles
        this.items.forEach(item => {
            const hasStyles = item.colStart || item.colEnd || item.rowStart || item.rowEnd ||
                item.justifySelf || item.alignSelf;

            if (hasStyles) {
                css += `\n.item-${item.id} {\n`;
                if (item.colStart || item.colEnd) {
                    css += `  grid-column: ${item.colStart || 'auto'} / ${item.colEnd || 'auto'};\n`;
                }
                if (item.rowStart || item.rowEnd) {
                    css += `  grid-row: ${item.rowStart || 'auto'} / ${item.rowEnd || 'auto'};\n`;
                }
                if (item.justifySelf) {
                    css += `  justify-self: ${item.justifySelf};\n`;
                }
                if (item.alignSelf) {
                    css += `  align-self: ${item.alignSelf};\n`;
                }
                css += `}\n`;
            }
        });

        document.getElementById('css-code').textContent = css;

        // Generate HTML
        let html = `<div class="container">\n`;
        this.items.forEach(item => {
            const hasClass = item.colStart || item.colEnd || item.rowStart || item.rowEnd ||
                item.justifySelf || item.alignSelf;
            html += `  <div class="item${hasClass ? ` item-${item.id}` : ''}">${item.id}</div>\n`;
        });
        html += `</div>`;

        document.getElementById('html-code').textContent = html;
    }

    loadTemplate(template) {
        const templates = {
            'holy-grail': {
                columns: 3,
                rows: 3,
                columnSizes: ['200px', '1fr', '200px'],
                rowSizes: ['auto', '1fr', 'auto'],
                items: [
                    { id: 1, colStart: 1, colEnd: 4 },  // Header
                    { id: 2 },  // Left sidebar
                    { id: 3 },  // Main content
                    { id: 4 },  // Right sidebar
                    { id: 5, colStart: 1, colEnd: 4 }   // Footer
                ]
            },
            'sidebar': {
                columns: 2,
                rows: 1,
                columnSizes: ['250px', '1fr'],
                rowSizes: ['1fr'],
                items: [
                    { id: 1 },
                    { id: 2 }
                ]
            },
            'cards': {
                columns: 3,
                rows: 2,
                columnSizes: ['1fr', '1fr', '1fr'],
                rowSizes: ['1fr', '1fr'],
                items: [
                    { id: 1 }, { id: 2 }, { id: 3 },
                    { id: 4 }, { id: 5 }, { id: 6 }
                ]
            },
            'masonry': {
                columns: 3,
                rows: 4,
                columnSizes: ['1fr', '1fr', '1fr'],
                rowSizes: ['100px', '100px', '100px', '100px'],
                items: [
                    { id: 1, rowStart: 1, rowEnd: 3 },
                    { id: 2 },
                    { id: 3, rowStart: 1, rowEnd: 3 },
                    { id: 4, rowStart: 3, rowEnd: 5 },
                    { id: 5 },
                    { id: 6 }
                ]
            },
            'dashboard': {
                columns: 4,
                rows: 3,
                columnSizes: ['1fr', '1fr', '1fr', '1fr'],
                rowSizes: ['auto', '1fr', '1fr'],
                items: [
                    { id: 1, colStart: 1, colEnd: 5 },  // Header
                    { id: 2, colStart: 1, colEnd: 3, rowStart: 2, rowEnd: 4 },  // Main chart
                    { id: 3 },
                    { id: 4 },
                    { id: 5 },
                    { id: 6 }
                ]
            }
        };

        const t = templates[template];
        if (!t) return;

        this.settings.columns = t.columns;
        this.settings.rows = t.rows;
        this.settings.columnSizes = [...t.columnSizes];
        this.settings.rowSizes = [...t.rowSizes];

        document.getElementById('columns').value = t.columns;
        document.getElementById('rows').value = t.rows;

        this.items = t.items.map((item, i) => ({
            id: item.id,
            colStart: item.colStart || null,
            colEnd: item.colEnd || null,
            rowStart: item.rowStart || null,
            rowEnd: item.rowEnd || null,
            justifySelf: '',
            alignSelf: ''
        }));

        this.itemCount = this.items.length;
        this.selectedItem = null;
        this.closeItemEditor();
        this.updateSizeInputs();
        this.updateGrid();
    }

    reset() {
        this.settings = {
            columns: 3,
            rows: 3,
            columnGap: 10,
            columnGapUnit: 'px',
            rowGap: 10,
            rowGapUnit: 'px',
            columnSizes: ['1fr', '1fr', '1fr'],
            rowSizes: ['1fr', '1fr', '1fr'],
            justifyItems: 'stretch',
            alignItems: 'stretch',
            justifyContent: 'start',
            alignContent: 'start'
        };

        // Reset form
        document.getElementById('columns').value = 3;
        document.getElementById('rows').value = 3;
        document.getElementById('column-gap').value = 10;
        document.getElementById('row-gap').value = 10;
        document.getElementById('justify-items').value = 'stretch';
        document.getElementById('align-items').value = 'stretch';
        document.getElementById('justify-content').value = 'start';
        document.getElementById('align-content').value = 'start';

        this.clearItems();
        this.addDefaultItems();
        this.updateSizeInputs();
        this.updateGrid();
    }

    copyCSS() {
        const css = document.getElementById('css-code').textContent;
        navigator.clipboard.writeText(css).then(() => {
            this.showToast('CSS copied to clipboard!');
        });
    }

    showToast(message) {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.classList.add('active');
        setTimeout(() => toast.classList.remove('active'), 2000);
    }

    toCamelCase(str) {
        return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    new GridGenerator();
});
