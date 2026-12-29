import { apiPortfolioService } from "./api/api-portfolio-service";
import { httpContactService } from "./contact-service";
import type { ContactService, PortfolioService } from "./contracts";

/**
 * Single entry point for data access.
 * Portfolio data comes from the Express API. Contact messages are POSTed to it.
 */
export const portfolioService: PortfolioService = apiPortfolioService;
export const contactService: ContactService = httpContactService;

export { ServiceUnavailableError } from "./contracts";
