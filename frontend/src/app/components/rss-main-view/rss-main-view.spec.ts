import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RssMainView } from './rss-main-view';

describe('RssMainView', () => {
  let component: RssMainView;
  let fixture: ComponentFixture<RssMainView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RssMainView]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RssMainView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
