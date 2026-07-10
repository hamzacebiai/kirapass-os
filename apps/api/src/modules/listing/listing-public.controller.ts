import { Controller, Get, Param, Query } from '@nestjs/common';
import { ListingService } from './listing.service';
import { SearchListingsDto } from './dto/search-listings.dto';

// PUBLIC marketplace read surface — NO authentication, NO agency isolation.
// Exposes ONLY PUBLISHED listings with a safe public projection. Detail returns
// 404 for any non-published state. Reuses ListingService (no duplicated query).
@Controller('public/listings')
export class ListingPublicController {
  constructor(private readonly listings: ListingService) {}

  @Get()
  list() {
    return this.listings.listPublic();
  }

  // Additive search endpoint (paginated envelope). Declared BEFORE :id so the
  // literal "search" segment is not captured as an id. Existing GET / (array)
  // is unchanged for backward compatibility.
  @Get('search')
  search(@Query() dto: SearchListingsDto) {
    return this.listings.searchPublic(dto);
  }

  @Get(':id')
  getById(@Param('id') id: string) {
    return this.listings.getPublicById(id);
  }
}
