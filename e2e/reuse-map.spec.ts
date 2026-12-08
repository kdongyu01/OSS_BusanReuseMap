import { expect, test } from '@playwright/test'

test('사용자가 잔여자재를 필터링하고 신규 자재를 등록하며 매칭을 요청할 수 있다', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: '산업단지 잔여자재 재사용 지도' })).toBeVisible()

  await page.getByLabel('자재 유형').selectOption('steel')
  await expect(page.getByTestId('card-mat-001')).toContainText('아연도금 각파이프 50x50')

  await page.getByRole('button', { name: '재사용 매칭 요청' }).first().click()
  await expect(page.getByText('매칭 요청 기록됨')).toBeVisible()

  await page.getByLabel('등록 자재명').fill('E2E 테스트 철판 3T')
  await page.getByRole('button', { name: '자재 등록' }).click()
  await expect(page.getByTestId('card-mat-006')).toContainText('E2E 테스트 철판 3T')
})
