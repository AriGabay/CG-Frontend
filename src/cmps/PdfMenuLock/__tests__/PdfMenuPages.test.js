import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { PdfMenuPages } from '../PdfMenuPages';
import { PDF_MENUS } from '../../../services/pdfMenus';

const MENU = PDF_MENUS.tishray;

describe('PdfMenuPages text alternative', () => {
  it('has one text entry per page image', () => {
    expect(MENU.text).toHaveLength(MENU.pages.length);
  });

  it('follows each page image with its categories as headings and lists', () => {
    render(<PdfMenuPages menu={MENU} />);
    expect(
      screen.getByRole('img', { name: 'תפריט חגי תשרי — עמוד 1 מתוך 2' })
    ).toBeInTheDocument();
    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((h) => h.textContent);
    expect(headings).toEqual([
      'עופות',
      'פחמימות וירקות',
      'בשרים',
      'דגים',
      'סלטים',
      'מטוגנים',
      'מאפים',
      'ממולאים צמחוני',
      'צלחת ברכות',
    ]);
    const fish = screen.getByRole('heading', { name: 'דגים' });
    const list = within(fish.nextElementSibling);
    expect(list.getByText('קציצות גפילטע פיש')).toBeInTheDocument();
  });

  it('keeps the text out of sight', () => {
    render(<PdfMenuPages menu={MENU} />);
    const heading = screen.getByRole('heading', { name: 'עופות' });
    expect(heading.parentElement).toHaveStyle({ position: 'absolute' });
  });

  it('takes the heading level from its container', () => {
    render(<PdfMenuPages menu={MENU} headingLevel={3} />);
    expect(screen.queryAllByRole('heading', { level: 2 })).toHaveLength(0);
    expect(screen.getByRole('heading', { level: 3, name: 'סלטים' })).toBeInTheDocument();
  });

  it('says the PDF link opens a new window', () => {
    render(<PdfMenuPages menu={MENU} />);
    expect(
      screen.getByRole('link', {
        name: 'להורדה או הדפסה של התפריט (PDF) (נפתח בחלון חדש)',
      })
    ).toHaveAttribute('target', '_blank');
  });
});
