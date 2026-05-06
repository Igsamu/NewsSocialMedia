import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyMedia } from './my-media';

describe('MyMedia', () => {
  let component: MyMedia;
  let fixture: ComponentFixture<MyMedia>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyMedia]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyMedia);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
