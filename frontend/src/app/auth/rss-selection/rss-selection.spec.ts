import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RssSelection } from './rss-selection';

describe('RssSelection', () => {
  let component: RssSelection;
  let fixture: ComponentFixture<RssSelection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RssSelection]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RssSelection);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
