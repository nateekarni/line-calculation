'use client';

import React, { useState } from 'react';
import { 
  Info, 
  Truck, 
  Coins, 
  HelpCircle, 
  Percent, 
  Calculator, 
  ArrowRight,
  ShieldAlert,
  ArrowUpDown,
  BookOpen,
  Settings,
  X,
  MessageSquare,
  ShoppingBag,
  Store,
  Music,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  solveLineShopping, 
  solveShopee, 
  solveLazada, 
  solveTikTok, 
  RoundingMode, 
  CalculationResult,
  PRODUCT_CATEGORIES,
  ProductCategory
} from '@/lib/calculator-logic';

export default function CalculatorDashboard() {
  // Inputs
  const [coverPrice, setCoverPrice] = useState<number>(250);
  const [discount, setDiscount] = useState<number>(0);
  const [shippingFee, setShippingFee] = useState<number>(40);
  const [actualShippingCost, setActualShippingCost] = useState<number>(40);
  const [roundingMode, setRoundingMode] = useState<RoundingMode>('integer');
  const [activeTab, setActiveTab] = useState<string>('line');

  // Product Category Selection
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('books');

  // Platform specific configurations
  const [lineIncludeTx, setLineIncludeTx] = useState<boolean>(true);
  const [lineIncludeSv, setLineIncludeSv] = useState<boolean>(true);
  const [shopeeServiceRate, setShopeeServiceRate] = useState<number>(0.0535); // 0.0, 0.0535, 0.0749

  // State for inline Settings accordion
  const [isOpenSettingsInline, setIsOpenSettingsInline] = useState<boolean>(false);
  
  // State for Bottom Bar accordion details
  const [isExpandedResult, setIsExpandedResult] = useState<boolean>(false);

  // Find active category
  const activeCategory = PRODUCT_CATEGORIES.find(c => c.id === selectedCategoryId) || PRODUCT_CATEGORIES[0];

  // Calculate results for all platforms (always use 2026 rates, dynamic category rates)
  const lineResult = solveLineShopping(coverPrice, discount, shippingFee, actualShippingCost, lineIncludeTx, lineIncludeSv, roundingMode);
  const shopeeResult = solveShopee(coverPrice, discount, shippingFee, actualShippingCost, shopeeServiceRate, roundingMode, '2026', activeCategory.shopeeRate);
  const lazadaResult = solveLazada(coverPrice, discount, shippingFee, actualShippingCost, roundingMode, '2026', activeCategory.lazadaRate);
  const tiktokResult = solveTikTok(coverPrice, discount, shippingFee, actualShippingCost, roundingMode, '2026', activeCategory.tiktokCommRate, activeCategory.tiktokGrowthRate);

  // Get active result based on tab selection
  let activeResult: CalculationResult;
  let platformName = '';
  switch (activeTab) {
    case 'line':
      activeResult = lineResult;
      platformName = 'LINE Shopping';
      break;
    case 'shopee':
      activeResult = shopeeResult;
      platformName = 'Shopee';
      break;
    case 'lazada':
      activeResult = lazadaResult;
      platformName = 'Lazada';
      break;
    case 'tiktok':
      activeResult = tiktokResult;
      platformName = 'TikTok Shop';
      break;
    default:
      activeResult = lineResult;
      platformName = 'LINE Shopping';
  }

  const getPlatformTabClass = (id: string, isActive: boolean) => {
    const base = "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border shrink-0 transition-all cursor-pointer shadow-2xs ";
    if (!isActive) {
      return base + "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-850 dark:text-zinc-400 dark:hover:text-zinc-250";
    }
    switch (id) {
      case 'line':
        return base + "bg-emerald-50/60 border-[#06C755] text-[#06C755] dark:bg-emerald-950/25";
      case 'shopee':
        return base + "bg-orange-50/60 border-[#EE4D2D] text-[#EE4D2D] dark:bg-orange-950/25";
      case 'lazada':
        return base + "bg-blue-50/60 border-[#001489] text-[#001489] dark:bg-blue-950/25";
      case 'tiktok':
        return base + "bg-zinc-900 border-zinc-900 text-white dark:bg-zinc-50 dark:border-zinc-50 dark:text-zinc-950";
      default:
        return base;
    }
  };

  return (
    <div className="h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col font-sans antialiased text-zinc-900 dark:text-zinc-50 overflow-hidden">
      {/* Navbar Header (Full Width edge-to-edge) */}
      <nav className="sticky top-0 z-30 w-full bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800/80 shrink-0">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-zinc-900 dark:text-zinc-50" />
            <span className="font-bold text-base tracking-tight text-zinc-900 dark:text-zinc-50">
              คำนวณราคาขาย
            </span>
          </div>
        </div>
      </nav>

      {/* 1. Platform Tabs Selector (Outside content container, transparent & borderless, scrolls flush to edge) */}
      <div className="w-full overflow-x-auto scrollbar-none pt-5 pb-2 px-4 shrink-0">
        <div className="max-w-2xl mx-auto flex flex-row gap-2.5 flex-nowrap">
          <button
            type="button"
            onClick={() => setActiveTab('line')}
            className={getPlatformTabClass('line', activeTab === 'line')}
          >
            <MessageSquare className={`h-4.5 w-4.5 ${activeTab === 'line' ? 'text-[#06C755]' : 'text-zinc-400'}`} />
            <span>LINE Shopping</span>
          </button>
          
          <button
            type="button"
            onClick={() => setActiveTab('shopee')}
            className={getPlatformTabClass('shopee', activeTab === 'shopee')}
          >
            <ShoppingBag className={`h-4.5 w-4.5 ${activeTab === 'shopee' ? 'text-[#EE4D2D]' : 'text-zinc-400'}`} />
            <span>Shopee</span>
          </button>
          
          <button
            type="button"
            onClick={() => setActiveTab('lazada')}
            className={getPlatformTabClass('lazada', activeTab === 'lazada')}
          >
            <Store className={`h-4.5 w-4.5 ${activeTab === 'lazada' ? 'text-[#001489]' : 'text-zinc-400'}`} />
            <span>Lazada</span>
          </button>
          
          <button
            type="button"
            onClick={() => setActiveTab('tiktok')}
            className={getPlatformTabClass('tiktok', activeTab === 'tiktok')}
          >
            <Music className={`h-4.5 w-4.5 ${activeTab === 'tiktok' ? 'text-white dark:text-zinc-950' : 'text-zinc-400'}`} />
            <span>TikTok Shop</span>
          </button>
        </div>
      </div>

      {/* Main Content Container (Centered layout with zero scroll, scrolls internally if height is limited) */}
      <div className="max-w-2xl w-full mx-auto px-4 pt-3 pb-28 space-y-4 flex-1 overflow-y-auto scrollbar-none">
        {/* 2. Compact Inputs Box */}
        <Card className="py-0 gap-0 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 shadow-sm rounded-xl overflow-hidden">
          <CardContent className="p-4 space-y-4">
            {/* Target / Cover Price */}
            <div className="space-y-1.5">
              <Label htmlFor="coverPrice" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                ยอดเงินสุทธิที่ต้องการได้รับ (บาท)
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger type="button" className="inline-flex">
                      <HelpCircle className="h-3.5 w-3.5 text-zinc-400 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-955 text-xs p-2 max-w-[240px]">
                      เป้าหมายจำนวนเงินสุทธิที่คุณต้องการได้รับสำหรับตัวสินค้าเล่มนี้จริงๆ หลังหักค่าธรรมเนียมแพลตฟอร์มและค่าขนส่งแล้ว
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </Label>
              <Input
                id="coverPrice"
                type="number"
                min="0"
                step="any"
                value={coverPrice || ''}
                onChange={(e) => setCoverPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                className="h-10 text-lg font-bold tracking-tight border-zinc-200 dark:border-zinc-800 rounded-md focus-visible:ring-zinc-950 dark:focus-visible:ring-zinc-50"
                placeholder="เช่น 250"
              />
            </div>

            {/* Other Inputs Grid (Compact 3 columns) */}
            <div className="grid grid-cols-3 gap-2.5 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80">
              {/* Shop Discount */}
              <div className="space-y-1">
                <Label htmlFor="discount" className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block truncate" title="ส่วนลดร้านค้า (ที่ป้อนในระบบ) (บาท)">
                  ส่วนลดในระบบ
                </Label>
                <Input
                  id="discount"
                  type="number"
                  min="0"
                  value={discount || ''}
                  onChange={(e) => setDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="h-8 border-zinc-200 dark:border-zinc-800 rounded-md text-xs px-2"
                  placeholder="0"
                />
              </div>

              {/* Shipping in System */}
              <div className="space-y-1">
                <Label htmlFor="shippingFee" className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block truncate" title="ค่าส่งในระบบ (ที่เรียกเก็บจากลูกค้า) (บาท)">
                  ค่าส่งในระบบ
                </Label>
                <Input
                  id="shippingFee"
                  type="number"
                  min="0"
                  value={shippingFee || ''}
                  onChange={(e) => setShippingFee(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="h-8 border-zinc-200 dark:border-zinc-800 rounded-md text-xs px-2"
                  placeholder="40"
                />
              </div>

              {/* Actual Shipping Cost */}
              <div className="space-y-1">
                <Label htmlFor="actualShippingCost" className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block truncate" title="ต้นทุนค่าส่งจริง (ที่ร้านค้าต้องจ่ายจริง) (บาท)">
                  ต้นทุนส่งจริง
                </Label>
                <Input
                  id="actualShippingCost"
                  type="number"
                  min="0"
                  value={actualShippingCost || ''}
                  onChange={(e) => setActualShippingCost(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="h-8 border-zinc-200 dark:border-zinc-800 rounded-md text-xs px-2"
                  placeholder="40"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 3. Collapsible Settings Card (Platform Specific variables) */}
        <Card className="py-0 gap-0 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 shadow-sm rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setIsOpenSettingsInline(!isOpenSettingsInline)}
            className="w-full px-3 py-3 flex justify-between items-center hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors border-b border-zinc-100 dark:border-zinc-800/80 cursor-pointer"
          >
            <span className="text-xs font-semibold text-zinc-850 dark:text-zinc-200 flex items-center gap-2">
              <Settings className="h-4.5 w-4.5 text-zinc-500" />
              ตั้งค่าแคมเปญและค่าธรรมเนียม
            </span>
            {isOpenSettingsInline ? (
              <ChevronUp className="h-4 w-4 text-zinc-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-zinc-400" />
            )}
          </button>
          
          {isOpenSettingsInline && (
            <CardContent className="p-4 space-y-5">
              
              {/* Product Category Select */}
              <div className="space-y-1.5 pb-3.5 border-b border-zinc-100 dark:border-zinc-850">
                <Label htmlFor="category-select" className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  หมวดหมู่สินค้า (มีผลต่ออัตราคอมมิชชั่น)
                </Label>
                <Select
                  value={selectedCategoryId}
                  onValueChange={setSelectedCategoryId}
                >
                  <SelectTrigger id="category-select" className="w-full text-xs font-medium cursor-pointer bg-white dark:bg-zinc-900/50">
                    <SelectValue placeholder="เลือกหมวดหมู่สินค้า" />
                  </SelectTrigger>
                  <SelectContent>
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Contextual Options */}
              {activeTab === 'line' && (
                <div className="space-y-3">
                  <Label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    บริการของ LINE Shopping
                  </Label>
                  <div className="space-y-4 pt-1">
                    <div className="flex justify-between items-center">
                      <div className="space-y-0.5">
                        <Label htmlFor="inline-line-tx" className="text-xs font-medium cursor-pointer">
                          คิดค่าธรรมเนียมชำระเงิน (3% + VAT)
                        </Label>
                        <p className="text-[10px] text-zinc-400">ปิดหากใช้การโอนตรง/ลูกค้าจ่ายเงินสด</p>
                      </div>
                      <Switch 
                        id="inline-line-tx" 
                        checked={lineIncludeTx} 
                        onCheckedChange={setLineIncludeTx}
                      />
                    </div>
                    <div className="flex justify-between items-center border-t border-zinc-100 dark:border-zinc-900/60 pt-3">
                      <div className="space-y-0.5">
                        <Label htmlFor="inline-line-sv" className="text-xs font-medium cursor-pointer">
                          คิดค่าบริการใช้ระบบ Service Fee (3% + VAT)
                        </Label>
                        <p className="text-[10px] text-zinc-400">ปิดหากมาจากลิงก์ส่วนตัว/แชทสั่งซื้อตรง</p>
                      </div>
                      <Switch 
                        id="inline-line-sv" 
                        checked={lineIncludeSv} 
                        onCheckedChange={setLineIncludeSv}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'shopee' && (
                <div className="space-y-3">
                  <Label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    เข้าร่วมแคมเปญร้านค้า Shopee
                  </Label>
                  <RadioGroup 
                    value={shopeeServiceRate.toString()} 
                    onValueChange={(val) => setShopeeServiceRate(parseFloat(val))}
                    className="grid grid-cols-1 gap-2 pt-1"
                  >
                    <div className="flex items-center space-x-2 border border-zinc-150 dark:border-zinc-800 p-2.5 rounded-md cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors">
                      <RadioGroupItem value="0" id="inline-shopee-0" />
                      <Label htmlFor="inline-shopee-0" className="text-xs font-medium cursor-pointer select-none">
                        ไม่เข้าร่วมโปรแกรมพิเศษ (0%)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 border border-zinc-150 dark:border-zinc-800 p-2.5 rounded-md cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors">
                      <RadioGroupItem value="0.0535" id="inline-shopee-5" />
                      <Label htmlFor="inline-shopee-5" className="text-xs font-medium cursor-pointer select-none">
                        โปรแกรมส่งฟรีร้านโค้ดคุ้ม (5.35%)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 border border-zinc-150 dark:border-zinc-800 p-2.5 rounded-md cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors">
                      <RadioGroupItem value="0.0749" id="inline-shopee-7" />
                      <Label htmlFor="inline-shopee-7" className="text-xs font-medium cursor-pointer select-none">
                        โปรแกรมส่งฟรี + คืนคอยน์ร้านโค้ดคุ้ม (7.49%)
                      </Label>
                    </div>
                  </RadioGroup>
                  <p className="text-[10px] text-zinc-400 mt-2 pl-1">
                    * อัตราค่าคอมมิชชั่นการขาย Shopee ปัจจุบันสำหรับหมวดหมู่นี้คือ {(activeCategory.shopeeRate * 100).toFixed(2)}% (รวม VAT)
                  </p>
                </div>
              )}

              {(activeTab === 'lazada' || activeTab === 'tiktok') && (
                <div className="bg-zinc-50 dark:bg-zinc-900/60 p-3.5 rounded-lg flex items-start gap-2 text-[11px] text-zinc-500 dark:text-zinc-400 border border-zinc-150 dark:border-zinc-800/80">
                  <Info className="h-4 w-4 text-zinc-450 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-zinc-700 dark:text-zinc-300">อัตราค่าธรรมเนียมตามเกณฑ์ ({platformName}):</p>
                    <ul className="list-disc pl-4 mt-1 space-y-0.5">
                      {activeTab === 'lazada' ? (
                        <>
                          <li>ค่าบริการคอมมิชชั่น: {(activeCategory.lazadaRate * 100).toFixed(2)}% (รวม VAT)</li>
                          <li>ธุรกรรมชำระเงิน: 3.21% (รวม VAT)</li>
                        </>
                      ) : (
                        <>
                          <li>ค่าธรรมเนียมคอมมิชชัน: {(activeCategory.tiktokCommRate * 100).toFixed(2)}% (รวม VAT)</li>
                          <li>ค่าธรรมเนียม Growth Fee: {(activeCategory.tiktokGrowthRate * 100).toFixed(2)}% (รวม VAT)</li>
                          <li>ธุรกรรมชำระเงิน: 3.21% (รวม VAT)</li>
                          <li>ค่าบริการคงที่รายออเดอร์: 1.07 บาท (รวม VAT)</li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>
              )}

              {/* Decimal Rounding Options (Global value inside accordion settings) */}
              <div className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-855">
                <Label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  วิธีการปัดเศษทศนิยม
                </Label>
                <RadioGroup 
                  value={roundingMode} 
                  onValueChange={(val) => setRoundingMode(val as RoundingMode)}
                  className="grid grid-cols-1 gap-2"
                >
                  <div className="flex items-center space-x-2 border border-zinc-155 dark:border-zinc-800 p-2.5 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors cursor-pointer">
                    <RadioGroupItem value="none" id="inline-r-none" />
                    <Label htmlFor="inline-r-none" className="text-xs font-medium cursor-pointer select-none">
                      ไม่ปัดเศษ (มีทศนิยม)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 border border-zinc-155 dark:border-zinc-800 p-2.5 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors cursor-pointer">
                    <RadioGroupItem value="integer" id="inline-r-int" />
                    <Label htmlFor="inline-r-int" className="text-xs font-medium cursor-pointer select-none">
                      ปัดขึ้นเป็นจำนวนเต็ม
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 border border-zinc-155 dark:border-zinc-800 p-2.5 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors cursor-pointer">
                    <RadioGroupItem value="five_nine" id="inline-r-fivenine" />
                    <Label htmlFor="inline-r-fivenine" className="text-xs font-medium cursor-pointer select-none">
                      ปัดขึ้นลงท้ายด้วย 5 หรือ 9
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 border border-zinc-155 dark:border-zinc-800 p-2.5 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors cursor-pointer">
                    <RadioGroupItem value="nine" id="inline-r-nine" />
                    <Label htmlFor="inline-r-nine" className="text-xs font-medium cursor-pointer select-none">
                      ปัดขึ้นลงท้ายด้วย 9
                    </Label>
                  </div>
                </RadioGroup>
              </div>

            </CardContent>
          )}
        </Card>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 shadow-xl max-w-2xl mx-auto md:rounded-t-2xl font-sans overflow-hidden">
        
        {/* Expanded Accordion Details Container (No backdrop overlay) */}
        {isExpandedResult && (
          <div className="divide-y divide-zinc-150 dark:divide-zinc-800 max-h-[50vh] overflow-y-auto text-xs text-zinc-650 dark:text-zinc-400">
            {/* Header / Context indicator */}
            <div className="px-5 py-3 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex justify-between items-center">
              <span className="font-semibold text-zinc-900 dark:text-zinc-50">
                รายละเอียดค่าใช้จ่ายทั้งหมด ({platformName})
              </span>
            </div>

            {/* Detailed rows */}
            {/* 1. Target Net */}
            <div className="px-5 py-2.5 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/10">
              <span className="font-semibold text-zinc-800 dark:text-zinc-200">1. ยอดเงินสุทธิที่ต้องการได้รับ</span>
              <span className="font-mono">{coverPrice.toFixed(2)} บาท</span>
            </div>

            {/* 2. Actual Shipping */}
            <div className="px-5 py-2.5 flex justify-between items-center">
              <span>2. บวก ต้นทุนค่าส่งที่ร้านจ่ายจริง</span>
              <span className="font-mono">+{actualShippingCost.toFixed(2)} บาท</span>
            </div>

            {/* 3. System Shipping */}
            <div className="px-5 py-2.5 flex justify-between items-center">
              <span>3. หัก ค่าส่งที่ลูกค้าจ่ายในระบบ</span>
              <span className="font-mono">-{shippingFee.toFixed(2)} บาท</span>
            </div>

            {/* 4. Net Payout Required */}
            <div className="px-5 py-2.5 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/10">
              <span className="font-bold text-zinc-800 dark:text-zinc-200">ยอดเงินโอนเป้าหมาย (ก่อนหักค่าธรรมเนียม)</span>
              <span className="font-mono font-bold">{Math.max(0, coverPrice + actualShippingCost - shippingFee).toFixed(2)} บาท</span>
            </div>

            {/* 5. Detailed Fees List */}
            <div className="px-5 py-3 space-y-2">
              <p className="font-semibold text-zinc-800 dark:text-zinc-200">บวก ค่าธรรมเนียมแพลตฟอร์ม:</p>
              <div className="space-y-1.5 pl-3">
                {activeResult.fees.commission > 0 && (
                  <div className="flex justify-between items-center">
                    <span>• ค่าธรรมเนียมการขาย ({activeTab === 'shopee' ? `${(activeCategory.shopeeRate * 100).toFixed(2)}%` : activeTab === 'lazada' ? `${(activeCategory.lazadaRate * 100).toFixed(2)}%` : `${(activeCategory.tiktokCommRate * 100).toFixed(2)}%`})</span>
                    <span className="font-mono">+{activeResult.fees.commission.toFixed(2)} บาท</span>
                  </div>
                )}
                {activeResult.fees.service > 0 && (
                  <div className="flex justify-between items-center">
                    <span>• {activeTab === 'tiktok' ? `ค่าสนับสนุนการเติบโต (${(activeCategory.tiktokGrowthRate * 100).toFixed(2)}%)` : 'ค่าบริการพิเศษ'}</span>
                    <span className="font-mono">+{activeResult.fees.service.toFixed(2)} บาท</span>
                  </div>
                )}
                {activeResult.fees.transaction > 0 && (
                  <div className="flex justify-between items-center">
                    <span>• ค่าธรรมเนียมธุรกรรม (3.21%)</span>
                    <span className="font-mono">+{activeResult.fees.transaction.toFixed(2)} บาท</span>
                  </div>
                )}
                {activeResult.fees.vat !== undefined && activeResult.fees.vat > 0 && (
                  <div className="flex justify-between items-center">
                    <span>• VAT 7% ของค่าบริการ</span>
                    <span className="font-mono">+{activeResult.fees.vat.toFixed(2)} บาท</span>
                  </div>
                )}
                {activeResult.fees.flat !== undefined && activeResult.fees.flat > 0 && (
                  <div className="flex justify-between items-center">
                    <span>• ค่าบริการโครงสร้างพื้นฐาน</span>
                    <span className="font-mono">+{activeResult.fees.flat.toFixed(2)} บาท</span>
                  </div>
                )}
                <div className="flex justify-between items-center font-bold border-t border-dashed border-zinc-200 dark:border-zinc-800 pt-1.5 text-zinc-800 dark:text-zinc-100">
                  <span>รวมค่าธรรมเนียมแพลตฟอร์ม</span>
                  <span className="font-mono">+{activeResult.fees.total.toFixed(2)} บาท</span>
                </div>
              </div>
            </div>

            {/* 6. Discount */}
            {discount > 0 && (
              <div className="px-5 py-2.5 flex justify-between items-center">
                <span>5. บวก ส่วนลดระบบ (เพื่อตั้งราคาเต็ม)</span>
                <span className="font-mono">+{discount.toFixed(2)} บาท</span>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800">
          {/* Row 1: Clickable details toggle (Muted Background) */}
          <button
            type="button"
            onClick={() => setIsExpandedResult(!isExpandedResult)}
            className="px-5 py-2.5 flex items-center justify-between bg-zinc-100 dark:bg-zinc-900/60 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/40 text-zinc-600 dark:text-zinc-300 transition-colors w-full cursor-pointer"
          >
            <span className="text-xs font-semibold">รายละเอียดค่าบริการ</span>
            {isExpandedResult ? (
              <ChevronDown className="h-4 w-4 text-zinc-500" />
            ) : (
              <ChevronUp className="h-4 w-4 text-zinc-500 animate-bounce" />
            )}
          </button>
          
          {/* Row 2: Final price presentation */}
          <div className="px-5 py-3.5 flex items-center justify-between bg-white dark:bg-zinc-955 md:rounded-b-2xl">
            <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400">ราคาขายแนะนำที่ต้องตั้งในระบบ</span>
            <span className="text-xl font-extrabold text-zinc-955 dark:text-white font-mono">
              ฿{activeResult.listingPrice.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
