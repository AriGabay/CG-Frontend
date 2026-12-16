import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { MemoryRouter, Route, Router } from 'react-router-dom';
import { createMemoryHistory } from 'history';

import { eventBus } from '../../../services/event-bus';
import { PriceForUnit } from '../../../cmps/PriceForUnit/PriceForUnit';
import { ProductPreview } from '../ProductPreview';
import { productService } from '../../../services/productService';

jest.mock('../../../services/productService', () => ({
  productService: { getProductById: jest.fn() },
}));
jest.mock('../../../services/cartService', () => ({
  cartService: { addToCart: jest.fn(() => Promise.resolve()) },
}));
jest.mock('../../../hooks/useCatalog', () => ({
  useCatalog: () => ({ products: [] }),
}));
jest.mock('../../../cmps/ImageCloud/ImageCloud', () => ({
  ImageCloud: () => null,
}));
jest.mock('../../../cmps/design/ProductCard', () => ({
  ProductCard: () => null,
}));
jest.mock('../../../cmps/design/QuickAddModal', () => ({
  QuickAddModal: () => null,
}));

const product = {
  id: 7,
  displayName: 'מוצר בדיקה',
  categoryId: 1,
  inStock: true,
  Price: { priceType: 'unit', SizePrices: [{ size: 1, amount: 10 }] },
};

const makeStore = () =>
  createStore(() => ({ product, menuType: 'weekend' }));

const renderPage = () =>
  render(
    <Provider store={makeStore()}>
      <MemoryRouter initialEntries={['/product/7']}>
        <Route path="/product/:productId" component={ProductPreview} />
      </MemoryRouter>
    </Provider>
  );

describe('PriceForUnit hintId contract', () => {
  const renderUnit = (props) =>
    render(
      <Provider store={makeStore()}>
        <PriceForUnit
          productOrder={{}}
          setProductOrder={() => {}}
          {...props}
        />
      </Provider>
    );

  it('puts hintId and aria-live on the total row', () => {
    renderUnit({ hintId: 'my-hint' });
    const row = document.getElementById('my-hint');
    expect(row).not.toBeNull();
    expect(row).toHaveAttribute('aria-live', 'polite');
    expect(row).toHaveTextContent('נא לבחור כמות יחידות');
  });

  it('renders without an id attribute when hintId is omitted', () => {
    const { container } = renderUnit({});
    const row = container.querySelector('[aria-live="polite"]:not(span)');
    expect(row).not.toBeNull();
    expect(row.hasAttribute('id')).toBe(false);
  });
});

describe('ProductPreview add-to-cart announcements', () => {
  beforeEach(() => {
    window.scrollTo = jest.fn();
    jest.useFakeTimers();
  });
  afterEach(() => jest.useRealTimers());

  it('links the add button to the hint row', () => {
    renderPage();
    const btn = screen.getByRole('button', { name: 'הוסף לעגלת הקניות' });
    const id = btn.getAttribute('aria-describedby');
    expect(id).toBeTruthy();
    const row = document.getElementById(id);
    expect(row).toHaveTextContent('נא לבחור כמות יחידות');
    expect(row).toHaveAttribute('aria-live', 'polite');
  });

  it('updates the hint row to the total after choosing a quantity', () => {
    renderPage();
    const btn = screen.getByRole('button', { name: 'הוסף לעגלת הקניות' });
    const row = document.getElementById(btn.getAttribute('aria-describedby'));
    expect(row).toHaveTextContent('נא לבחור כמות יחידות');
    fireEvent.click(screen.getByRole('button', { name: 'הוסף כמות' }));
    expect(row).toHaveTextContent('סה"כ');
    expect(row).not.toHaveTextContent('נא לבחור');
    expect(row).toHaveAttribute('aria-live', 'polite');
  });

  it('announces via role=alert when clicking with no quantity, and re-announces', () => {
    const spy = jest.spyOn(eventBus, 'dispatch');
    renderPage();
    const btn = screen.getByRole('button', { name: 'הוסף לעגלת הקניות' });
    expect(screen.getByRole('alert')).toHaveTextContent('');
    fireEvent.click(btn);
    act(() => {
      jest.runAllTimers();
    });
    expect(screen.getByRole('alert')).toHaveTextContent('לא נבחרה כמות');
    expect(screen.getByRole('alert')).toHaveStyle({ position: 'absolute' });
    expect(spy).toHaveBeenCalledWith('error', { message: 'לא נבחרה כמות' });
    // repeat click clears first, then sets again
    fireEvent.click(btn);
    expect(screen.getByRole('alert')).toHaveTextContent('');
    act(() => {
      jest.runAllTimers();
    });
    expect(screen.getByRole('alert')).toHaveTextContent('לא נבחרה כמות');
    spy.mockRestore();
  });

  it('clears a pending quantity alert when another product opens', () => {
    productService.getProductById.mockReturnValue(new Promise(() => {}));
    const history = createMemoryHistory({ initialEntries: ['/product/7'] });
    render(
      <Provider store={makeStore()}>
        <Router history={history}>
          <Route path="/product/:productId" component={ProductPreview} />
        </Router>
      </Provider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'הוסף לעגלת הקניות' }));
    act(() => {
      jest.runAllTimers();
    });
    expect(screen.getByRole('alert')).toHaveTextContent('לא נבחרה כמות');
    // A related product (still loading), then back to a loaded one.
    act(() => {
      history.push('/product/8');
    });
    act(() => {
      history.push('/product/7');
    });
    act(() => {
      jest.runAllTimers();
    });
    expect(screen.getByRole('alert')).toHaveTextContent('');
  });
});
